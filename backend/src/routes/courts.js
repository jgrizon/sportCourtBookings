const express = require('express');
const pool = require('../db');

const router = express.Router();

const courtSelect = `SELECT c.id, c.name, c.sport, c.capacity, c.price_per_hour AS pricePerHour, c.is_indoor AS isIndoor, f.id AS facilityId, f.name AS facilityName, f.address, f.city, f.opening_time AS openingTime, f.closing_time AS closingTime
                        FROM court c JOIN facility f ON c.facility_id = f.id`;

const { requireOwner } = require('../auth');
const ownsFacility = async (facilityId, ownerId) => {
    const [rows] = await pool.execute(
        `SELECT id FROM facility WHERE id = ? AND owner_id = ?`, [facilityId, ownerId]
    );
    return rows.length > 0;
}
const ownsCourt = async (courtId, ownerId) => {
    const [rows] = await pool.execute(
        `SELECT c.id FROM court c JOIN facility f ON c.facility_id = f.id WHERE c.id = ? AND f.owner_id = ?`, [courtId, ownerId]
    );
    return rows.length > 0;
}

const addCourt = async (req,res,next) => {
    try {
        const { name, sport, capacity, pricePerHour, isIndoor, facilityId } = req.body;
        if(!facilityId || !name || !sport || !capacity || pricePerHour === undefined) {
            res.status(400).json({success: false, message: "all fields are rquired"});
            return;
        }
        if(!await ownsFacility(facilityId, req.session.user.id)) {
            res.status(403).json({success: false, message: "You do not own this facility"});
            return;
        }
        const [queryResult] = await pool.execute(
            `INSERT INTO court (facility_id, name, sport, capacity, price_per_hour, is_indoor) VALUES (?,?,?,?,?,?)`,
            [facilityId, name.trim(), sport.trim(), capacity, pricePerHour, isIndoor ? 1 : 0]
        );
        res.json({success: true, message: "Court added successfully", courtId: queryResult.insertId});
    } catch (error) {
        next(error);
    }
}

const editCourt = async (req,res,next) => {
    try{
        const { name, sport, capacity, pricePerHour, isIndoor } = req.body;

        if(!name || !sport || !capacity || pricePerHour === undefined) {
            res.status(400).json({success: false, message: "all fields are rquired"});
            return;
        }
        if (!await ownsCourt(req.params.courtId, req.session.user.id)) {
            res.status(403).json({success: false, message: "You do not own this court"});
            return;
        }
        await pool.execute(
            `UPDATE court SET name = ?, sport = ?, capacity = ?, price_per_hour = ?, is_indoor = ? WHERE id = ?`,
            [name.trim(), sport.trim(), capacity, pricePerHour, isIndoor ? 1 : 0, req.params.courtId]
        );
        res.json({success: true, message: "Court updated successfully"});
    } catch (error) {
        next(error);
    }
}

const removeCourt = async (req,res,next) => {
    try {
        if (!await ownsCourt(req.params.courtId, req.session.user.id)) {
            res.status(403).json({success: false, message: "You do not own this court"});
            return;
        }
        await pool.execute(
            `DELETE FROM court WHERE id = ?`, [req.params.courtId]
        );
        res.json({success: true, message: "Court removed successfully"});
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            res.status(409).json({success: false, message: "Cannot delete court with existing bookings"});
            return;
        }
        next(error);
    }
}

const getCourts = async (req,res,next) => {
    try {
        const { search, sport, city, maxPrice, indoor, facilityId } = req.query;
        let sql = `${courtSelect} WHERE 1=1`;
        const values = [];

        if (search) {
            sql += ' AND (c.name LIKE ? OR f.name LIKE ?)';
            values.push(`%${search}%`, `%${search}%`);
        }
        if (sport) {
            sql += ' AND c.sport = ?';
            values.push(sport);
        }
        if (city) {
            sql += ' AND f.city = ?';
            values.push(city);
        }
        if (facilityId) {
            sql += ' AND c.facility_id = ?';
            values.push(facilityId);
        }
        if (maxPrice) {
            sql += ' AND c.price_per_hour <= ?';
            values.push(maxPrice);
        }
        if (indoor) {
            sql += ' AND c.is_indoor = ?';
            values.push(indoor === 'true' ? 1 : 0);
        }
        sql += ' ORDER BY c.name';

        const [rows] = await pool.execute(sql, values);
        res.json({courts: rows});
    } catch (error) {
        next(error);
    }
}

const getCourtById = async (req, res, next) => {
    try {
        const [rows] = await pool.execute(`${courtSelect} WHERE c.id = ?`, [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({message: 'Court not found'});
        }
        res.json({court: rows[0]});
    } catch (error) {
        next(error);
    }
};

router.get('/', getCourts);
router.post('/', requireOwner, addCourt);
router.get('/:id', getCourtById);
router.put('/:courtId', requireOwner, editCourt);
router.delete('/:courtId', requireOwner, removeCourt);

module.exports = router;