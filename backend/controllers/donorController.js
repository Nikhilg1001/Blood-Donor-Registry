const db = require('../config/db');

const registerDonor = async (req, res) => {
  const connection = await db.getConnection();

  try {
    const { last_donation_date, medical_conditions } = req.body;
    const userId = req.user.id;

    await connection.beginTransaction();

    const [existingDonor] = await connection.execute(
      'SELECT id FROM donors WHERE user_id = ?',
      [userId]
    );

    if (existingDonor.length > 0) {
      await connection.rollback();
      return res.status(400).json({ message: 'Already registered as a donor.' });
    }

    const [users] = await connection.execute(
      'SELECT blood_group, status FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'User not found.' });
    }

    const user = users[0];

    if (user.status !== 'approved') {
      await connection.rollback();
      return res.status(403).json({ message: 'Only approved users can register as donors.' });
    }

    await connection.execute(
      `INSERT INTO donors (user_id, blood_group, last_donation_date, medical_conditions)
       VALUES (?, ?, ?, ?)`,
      [userId, user.blood_group, last_donation_date || null, medical_conditions || null]
    );

    await connection.execute(
      'UPDATE users SET is_donor = TRUE WHERE id = ?',
      [userId]
    );

    await connection.execute(
      `INSERT INTO notifications (user_id, message) VALUES (?, ?)`,
      [userId, 'You have successfully registered as a blood donor.']
    );

    await connection.commit();
    return res.status(201).json({ message: 'Registered as donor successfully!' });
  } catch (error) {
    await connection.rollback();
    return res.status(500).json({ message: 'Donor registration failed.', error: error.message });
  } finally {
    connection.release();
  }
};

const getDonorProfile = async (req, res) => {
  try {
    const [donors] = await db.execute(
      `SELECT d.*, u.full_name, u.email, u.phone, u.address
       FROM donors d
       JOIN users u ON d.user_id = u.id
       WHERE d.user_id = ?`,
      [req.user.id]
    );

    if (donors.length === 0) {
      return res.status(404).json({ message: 'Donor profile not found.' });
    }

    return res.status(200).json({ donor: donors[0] });
  } catch (error) {
    return res.status(500).json({ message: 'Database error.', error: error.message });
  }
};

const updateAvailability = async (req, res) => {
  try {
    const { is_available } = req.body;

    if (typeof is_available !== 'boolean') {
      return res.status(400).json({ message: 'is_available must be true or false.' });
    }

    const [result] = await db.execute(
      'UPDATE donors SET is_available = ? WHERE user_id = ?',
      [is_available, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Donor profile not found.' });
    }

    return res.status(200).json({ message: 'Availability updated successfully!' });
  } catch (error) {
    return res.status(500).json({ message: 'Update failed.', error: error.message });
  }
};

const getDonationHistory = async (req, res) => {
  try {
    const [history] = await db.execute(
      `SELECT dh.*, br.hospital_name, br.location
       FROM donation_history dh
       LEFT JOIN blood_requests br ON dh.request_id = br.id
       JOIN donors d ON dh.donor_id = d.id
       WHERE d.user_id = ?
       ORDER BY dh.donation_date DESC`,
      [req.user.id]
    );

    return res.status(200).json({ history });
  } catch (error) {
    return res.status(500).json({ message: 'Database error.', error: error.message });
  }
};

module.exports = {
  registerDonor,
  getDonorProfile,
  updateAvailability,
  getDonationHistory
};