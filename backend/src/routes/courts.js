const express = require('express');
const pool = require('../db');

const router = express.Router();

const courtSelect = `SELECT c.id, c.name, c.sport, c.capacity, c.price_per_hour AS pricePerHour, c.is_indoor AS isIndoor, f.id AS facilityId, f.name AS facilityName, f.address, f.city, f.opening_time AS openingTime, f.closing_time AS closingTime
                        FROM court c JOIN facility f ON c.facility_id = f.id`;

router.get('/', async (req, res) => {
    const { search, sport, city, maxPrice, indoor } = req.query;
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
    if (maxPrice) {
        sql += ' AND c.price_per_hour <= ?';
        values.push(maxPrice);
    }
    if (indoor !== undefined) {
        sql += ' AND c.is_indoor = ?';
        values.push(indoor === 'true' ? 1 : 0);
    }
    sql += ' ORDER BY c.name';

    const [rows] = await pool.execute(sql, values);
    res.json({courts: rows});
});

router.get('/:id', async (req, res) => {
    const [rows] = await pool.execute(`${courtSelect} WHERE c.id = ?`, [req.params.id]);
    if (rows.length === 0) {
        return res.status(404).json({message: 'Court not found'});
        }
    res.json({court: rows[0]});     
});

module.exports = router;