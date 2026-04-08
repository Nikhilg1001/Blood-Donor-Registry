const db = require('../config/db');
const bcrypt = require('bcrypt');

const allowedBloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const getProfile = async (req, res) => {
  try {
    const [users] = await db.execute(
      `SELECT id, full_name, email, phone, blood_group, age, gender, address, role, is_donor, status, created_at
       FROM users
       WHERE id = ?`,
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

const updateProfile = async (req, res) => {
  try {
    const { full_name, phone, age, gender, address } = req.body;

    if (!full_name) {
      return res.status(400).json({ message: 'Full name is required.' });
    }

    await db.execute(
      `UPDATE users
       SET full_name = ?, phone = ?, age = ?, gender = ?, address = ?
       WHERE id = ?`,
      [full_name, phone || null, age || null, gender || null, address || null, req.user.id]
    );

    return res.status(200).json({ message: 'Profile updated successfully!' });
  } catch (error) {
    return res.status(500).json({ message: 'Update failed.', error: error.message });
  }
};

const changePassword = async (req, res) => {
  try {
    const { old_password, new_password } = req.body;

    if (!old_password || !new_password) {
      return res.status(400).json({ message: 'Old password and new password are required.' });
    }

    if (new_password.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }

    const [users] = await db.execute('SELECT password FROM users WHERE id = ?', [req.user.id]);

    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const isMatch = await bcrypt.compare(old_password, users[0].password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Old password is incorrect.' });
    }

    const hashedPassword = await bcrypt.hash(new_password, 10);

    await db.execute('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, req.user.id]);

    return res.status(200).json({ message: 'Password changed successfully!' });
  } catch (error) {
    return res.status(500).json({ message: 'Password update failed.', error: error.message });
  }
};

const getNotifications = async (req, res) => {
  try {
    const [notifications] = await db.execute(
      `SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC`,
      [req.user.id]
    );

    return res.status(200).json({ notifications });
  } catch (error) {
    return res.status(500).json({ message: 'Database error.', error: error.message });
  }
};

const markNotificationRead = async (req, res) => {
  try {
    const [result] = await db.execute(
      `UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?`,
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Notification not found.' });
    }

    return res.status(200).json({ message: 'Notification marked as read.' });
  } catch (error) {
    return res.status(500).json({ message: 'Database error.', error: error.message });
  }
};

const searchDonors = async (req, res) => {
  try {
    const { blood_group } = req.query;
    let query = `
      SELECT u.id, u.full_name, u.phone, u.blood_group, u.address,
             d.last_donation_date, d.is_available
      FROM users u
      JOIN donors d ON u.id = d.user_id
      WHERE u.status = 'approved' AND d.is_available = TRUE
    `;
    const params = [];

    if (blood_group) {
      if (!allowedBloodGroups.includes(blood_group)) {
        return res.status(400).json({ message: 'Invalid blood group.' });
      }
      query += ' AND u.blood_group = ?';
      params.push(blood_group);
    }

    query += ' ORDER BY u.created_at DESC';

    const [donors] = await db.execute(query, params);
    return res.status(200).json({ donors });
  } catch (error) {
    return res.status(500).json({ message: 'Database error.', error: error.message });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  getNotifications,
  markNotificationRead,
  searchDonors
};