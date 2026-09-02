require('dotenv').config();
const cors = require('cors');
const express = require('express');
const session = require('express-session');
const pool = require('./src/db');
const userRoutes = require('./src/routes/users');
const courtRoutes = require('./src/routes/courts');
const bookingRoutes = require('./src/routes/bookings');
const facilityRoutes = require('./src/routes/facilities');
const path = require('path');

const app = express();
const PORT = process.env.PORT;

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json());
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false, //dont save if not modified
    saveUninitialized: false, //dont save if no login
    cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 24 } // 1day
}))

app.use('/api/users', userRoutes);
app.use('/api/courts', courtRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/facilities', facilityRoutes);
app.use(express.static(path.join(__dirname, '..', 'dist')));
app.get('/*splat', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'dist', 'index.html'));
});

app.get('/api/health', async (req, res) => {
    const [rows] = await pool.query('SELECT NOW() AS now');
    res.json({status: 'ok', dbTime: rows[0].now});
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({success: false, message: 'Internal server error'});
})
app.listen(PORT, () => {
    console.log(`server is running on ${PORT}`)
});
