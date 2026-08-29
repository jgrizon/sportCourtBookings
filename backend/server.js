require('dotenv').config();

const express = require('express');
const pool = require('./src/db');

const app = express();
const PORT = 30063;

app.use(express.json());



app.get('/api/health', async (req, res) => {
    const [rows] = await pool.query('SELECT NOW() AS now');
    res.json({status: 'ok', dbTime: rows[0].now});
});

app.listen(PORT, () => {
    console.log(`server is running on ${PORT}`)
});
