const express = require('express');
const pool = require('../db');
const { hashPassword, verifyPassword } = require('../auth');

const router = express.Router();

router.post('/register', async (req, res) => {
    const { firstName, lastName, email, phone, password, role } = req.body;

    if(!firstName || !lastName || !email || !password) {
        return res.status(400).json({message: 'Missing required field/s', success: false});
    }
    if(password.length < 8) {
        return res.status(400).json({message: 'Password must be at least 8 characters long', success: false});
    }
    try {
        await pool.execute(
            'INSERT INTO user (first_name, last_name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?, ?)',
            [firstName.trim(), lastName.trim(), email.trim().toLowerCase(), phone || null, hashPassword(password), role === 'owner' ? 'owner' : 'user']
        );
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({message: 'Email already exists', success: false});
        }
        throw error;
    }
    res.status(201).json({message: 'User registered successfully', success: true});
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({message: 'Missing email or password', success: false});
    }
    const [rows] = await pool.execute('SELECT id, first_name, last_name, email, role, password_hash FROM user WHERE email = ?',
        [email.trim().toLowerCase()]
    );
    if (rows.length === 0 || !verifyPassword(password, rows[0].password_hash)) {
        return res.status(401).json({message: 'Invalid email or password', success: false});
    }
    req.session.user = {
        id: rows[0].id,
        firstName: rows[0].first_name,
        lastName: rows[0].last_name,
        email: rows[0].email,
        role: rows[0].role,
    };
    res.json({user: req.session.user});
    });

const getCurrentUser = (req, res) => {
  if (!req.session.user) {
    res.json({ loggedIn: false, user: null });
    return;
  }
  res.json({ loggedIn: true, user: req.session.user });
}

router.get('/me', getCurrentUser);

router.post('/logout', (req,res) => {
    req.session.destroy(() => res.json({message: 'Logged out successfully'}));
})

module.exports = router;
