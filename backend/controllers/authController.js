const db = require('../config/db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
require('dotenv').config();

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
      blood_group: user.blood_group
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const register = async (req, res) => {
  try {
    const { full_name, email, password, phone, blood_group, age, gender, address } = req.body;

    if (!full_name || !email || !password || !blood_group) {
      return res.status(400).json({ message: 'Please fill all required fields.' });
    }

    const [existingUsers] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) {
      return res.status(400).json({ message: 'Email already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.execute(
      `INSERT INTO users
      (full_name, email, password, phone, blood_group, age, gender, address, role, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'user', 'pending')`,
      [full_name, email, hashedPassword, phone || null, blood_group, age || null, gender || null, address || null]
    );

    return res.status(201).json({
      message: 'Registered successfully! Waiting for admin approval.'
    });
  } catch (error) {
    return res.status(500).json({ message: 'Registration failed.', error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const [users] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);

    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const user = users[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (user.role !== 'admin') {
      if (user.status === 'pending') {
        return res.status(403).json({ message: 'Your account is pending admin approval.' });
      }

      if (user.status === 'revoked') {
        return res.status(403).json({ message: 'Your account access has been revoked.' });
      }
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        status: user.status,
        blood_group: user.blood_group
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Login failed.', error: error.message });
  }
};

const getMe = async (req, res) => {
  try {
    const [users] = await db.execute(
      `SELECT id, full_name, email, phone, blood_group, age, gender, address, role, is_donor, status, created_at
       FROM users WHERE id = ?`,
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.status(200).json({ user: users[0] });
  } catch (error) {
    return res.status(500).json({ message: 'Database error.', error: error.message });
  }
};

module.exports = { register, login, getMe };