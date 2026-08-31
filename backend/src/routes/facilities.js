const express = require('express');
const router = express.Router();
const pool = require('../db');
const { requireOwner } = require('../auth');

const getMyFacilities = async (req,res,next) => {
    try { 
        const [rows] = await pool.execute(
            `SELECT id, name, address, city, opening_time AS openingTime, closing_time AS closingTime
            FROM facility WHERE owner_id = ? ORDER BY name`,
            [req.session.user.id]
        );

        res.json({success: true, facilities: rows});
    } catch (error) {
        next(error);
    }
}

const addFacility = async (req,res,next) => {
    try {
        const { name, address, city, openingTime, closingTime } = req.body;

        if(!name || !address || !city || !openingTime || !closingTime) {
            res.status(400).json({success: false, message: "Missing required fields"});
            return;
        }
        const [queryResult] = await pool.execute(
            `INSERT INTO facility (owner_id, name, address, city, opening_time, closing_time)
            VALUES (?,?,?,?,?,?)`,
            [req.session.user.id, name.trim(), address.trim(), city.trim(), openingTime || '08:00:00', closingTime || '22:00:00']
        );
        res.json({success: true, message: "Facility added successfully", facilityId: queryResult.insertId});
    } catch (error) {
        next(error);
    }
}

const editFacility = async (req,res,next) => {
    try {
        const { name, address, city, openingTime, closingTime } = req.body;

        if(!name || !address || !city || !openingTime || !closingTime) {
            res.status(400).json({success: false, message: "Missing required fields"});
            return;
        }
        const [facilities] = await pool.execute(
            `SELECT id FROM facility WHERE id = ? AND owner_id = ?`, [req.params.facilityId, req.session.user.id]
        );
        if (facilities.length === 0) {
            res.status(404).json({success: false, message: "Facility not found"});
            return;
        }
        await pool.execute(
            `UPDATE facility SET name = ?, address = ?, city = ?, opening_time = ?, closing_time = ? WHERE id = ?`,
            [name.trim(), address.trim(), city.trim(), openingTime, closingTime, req.params.facilityId]
        );
        res.json({success: true, message: "Facility updated successfully"});
    } catch (error) {
        next(error);    
    }
}

const removeFacility = async (req,res,next) => {
    try {
        const [queryResult] = await pool.execute(
            `DELETE FROM facility WHERE id = ? AND owner_id = ?`, [req.params.facilityId, req.session.user.id]
        );
        if (queryResult.affectedRows === 0) {
            res.status(404).json({success: false, message: "Facility not found"});
            return;
        }
        res.json({success: true, message: "Facility removed successfully"});
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            res.status(409).json({success: false, message: "Cannot delete facility with existing bookings"});
            return;
        }
        next(error);
    }
}

router.get('/my', requireOwner, getMyFacilities);
router.post('/', requireOwner, addFacility);
router.put('/:facilityId', requireOwner, editFacility);
router.delete('/:facilityId', requireOwner, removeFacility);

module.exports = router;