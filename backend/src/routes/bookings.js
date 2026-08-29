const express = require('express');
const router = express.Router();
const pool = require('../db');
const { requireLogin } = require('../auth');

//zasedeni termini za igrisce na dan x
const getAvailability = async (req, res, next) => {
    try {
        const courtId = req.params.courtId;
        const date = req.query.date;
        if (!date) {
            res.status(400).json({success: false, message: "date required"});
            return;
        }
        const [rows] = await pool.execute(
        `SELECT start_time AS startTime, end_time AS endTime FROM booking WHERE court_id = ?
            AND status = 'confirmed' AND start_time >= ? AND start_time < ? + INTERVAL 1 DAY
            ORDER BY start_time`,
        [courtId, date, date]);
        res.json({success: true, bookings: rows});
    } catch (error) {
        next(error);
    }
}

const getMyBookings = async (req, res, next) => {
    try {
        const [rows] = await pool.execute(
            `SELECT b.id, b.start_time AS startTime, b.end_time AS endTime, b.total_price AS totalPrice, b.status, c.name AS courtName, f.name AS facilityName, f.city
            FROM booking b JOIN court c ON c.id = b.court_id JOIN facility f ON f.id = c.facility_id
            WHERE b.user_id = ? ORDER BY b.start_time DESC`,
            [req.session.user.id]
        );
        res.json({success: true, bookings: rows});
    } catch (error) {
        next(error);
    }
}

const addBooking = async (req, res, next) => {
    const connection = await pool.getConnection();

    try {
        const { courtId, startTime, endTime } = req.body;

        if (!courtId || !startTime || !endTime) {
            res.status(400).json({success: false, message: "Missing required fields"});
            return;
        }
    const start = new Date(startTime);
    const end = new Date(endTime);

    if(start >= end) {
        res.status(400).json({success: false, message: "End time must be after start time"});
        return;
    }

    if (start < new Date()) {
        res.status(400).json({success: false, message: "Start time must be in the future"});
        return;
    }
    //transakcija rabimo ker je treba prvo preverit in pol vstavit
    await connection.beginTransaction();
    //FOR UPDATE: zeklene vrstico igrisca da ga bne moreta dva al vec naenkrat
    const [courts] = await connection.execute(
        "SELECT price_per_hour FROM court WHERE id = ? FOR UPDATE", [courtId]
    );

    if (courts.length === 0) {
        await connection.rollback();
        res.status(404).json({success: false, message: "Court not found"});
        return;
    }

    const [overlapping] = await connection.execute(
        `SELECT id FROM booking WHERE court_id = ? AND status = 'confirmed' AND start_time < ? AND end_time > ?`,
        [courtId, end, start]);

    if (overlapping.length > 0) {
        await connection.rollback();
        res.status(409).json({success: false, message: "Court is already booked for the selected time"});
        return;
    }

    const hours = (end - start) / (1000 * 60 * 60);
    const totalPrice = (hours * Number(courts[0].price_per_hour)).toFixed(2);

    const [queryResult] = await connection.execute(
        `INSERT INTO booking (user_id, court_id, start_time, end_time, total_price) VALUES (?,?,?,?,?)`,
        [req.session.user.id, courtId, start, end, totalPrice]
    )
    await connection.commit();
    res.status(201).json({success: true, message: "booking created", bookingId: queryResult.insertId, totalPrice: totalPrice});
    } catch (error) {
        await connection.rollback();
        next(error);
    } finally {
        connection.release();
    }
};

const cancelBooking = async (req,res,next) => {
    try {
        const [queryResult] = await pool.execute(
            `UPDATE booking SET status = 'cancelled' WHERE id = ? AND user_id = ? AND status = 'confirmed'`,
            [req.params.bookingId, req.session.user.id]
        )
        if (queryResult.affectedRows === 0) {
            res.status(404).json({success: false, message: "Booking not found or cannot be cancelled"});
            return;
        }
        res.status(200).json({success: true, message: "booking cancelled"});
    } catch (error) {
        next(error);
    }
}

router.get('/court/:courtId/availability', getAvailability);
router.get('/my', requireLogin, getMyBookings);
router.post('/', requireLogin, addBooking);
router.post('/:bookingId/cancel', requireLogin, cancelBooking);

module.exports = router;