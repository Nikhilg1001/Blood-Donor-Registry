const db = require('../config/db');

const getAllUsers = async (req, res) => {
  try {
    const [users] = await db.execute(
      `SELECT id, full_name, email, phone, blood_group, age, gender, role, is_donor, status, created_at
       FROM users
       WHERE role = 'user'
       ORDER BY created_at DESC`
    );

    return res.status(200).json({ users });
  } catch (error) {
    return res.status(500).json({ message: 'Database error.', error: error.message });
  }
};

const getPendingUsers = async (req, res) => {
  try {
    const [users] = await db.execute(
      `SELECT id, full_name, email, phone, blood_group, age, gender, status, created_at
       FROM users
       WHERE status = 'pending' AND role = 'user'
       ORDER BY created_at DESC`
    );

    return res.status(200).json({ users });
  } catch (error) {
    return res.status(500).json({ message: 'Database error.', error: error.message });
  }
};

const approveUser = async (req, res) => {
  const connection = await db.getConnection();
  try {
    const userId = req.params.id;
    await connection.beginTransaction();

    const [result] = await connection.execute(
      `UPDATE users SET status = 'approved' WHERE id = ? AND role = 'user'`,
      [userId]
    );

    if (result.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'User not found.' });
    }

    await connection.execute(
      `INSERT INTO notifications (user_id, message) VALUES (?, ?)`,
      [userId, 'Your account has been approved! You can now access your dashboard.']
    );

    await connection.commit();
    return res.status(200).json({ message: 'User approved successfully!' });
  } catch (error) {
    await connection.rollback();
    return res.status(500).json({ message: 'Database error.', error: error.message });
  } finally {
    connection.release();
  }
};

const revokeUser = async (req, res) => {
  const connection = await db.getConnection();
  try {
    const userId = req.params.id;
    await connection.beginTransaction();

    const [result] = await connection.execute(
      `UPDATE users SET status = 'revoked' WHERE id = ? AND role = 'user'`,
      [userId]
    );

    if (result.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'User not found.' });
    }

    await connection.execute(
      `INSERT INTO notifications (user_id, message) VALUES (?, ?)`,
      [userId, 'Your account access has been revoked by the admin.']
    );

    await connection.commit();
    return res.status(200).json({ message: 'User access revoked successfully!' });
  } catch (error) {
    await connection.rollback();
    return res.status(500).json({ message: 'Database error.', error: error.message });
  } finally {
    connection.release();
  }
};

const getAllDonors = async (req, res) => {
  try {
    const [donors] = await db.execute(
      `SELECT u.id, u.full_name, u.email, u.phone, u.blood_group, u.address,
              d.last_donation_date, d.is_available, d.medical_conditions, d.created_at
       FROM users u
       JOIN donors d ON u.id = d.user_id
       WHERE u.status = 'approved'
       ORDER BY d.created_at DESC`
    );

    return res.status(200).json({ donors });
  } catch (error) {
    return res.status(500).json({ message: 'Database error.', error: error.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const [
      [totalUsers],
      [pendingUsers],
      [totalDonors],
      [pendingRequests],
      [emergencyRequests]
    ] = await Promise.all([
      db.execute(`SELECT COUNT(*) AS total FROM users WHERE role = 'user'`),
      db.execute(`SELECT COUNT(*) AS total FROM users WHERE status = 'pending' AND role = 'user'`),
      db.execute(`SELECT COUNT(*) AS total FROM donors`),
      db.execute(`SELECT COUNT(*) AS total FROM blood_requests WHERE status = 'pending'`),
      db.execute(`SELECT COUNT(*) AS total FROM blood_requests WHERE urgency = 'emergency' AND status = 'pending'`)
    ]);

    return res.status(200).json({
      stats: {
        total_users: totalUsers[0].total,
        pending_users: pendingUsers[0].total,
        total_donors: totalDonors[0].total,
        pending_requests: pendingRequests[0].total,
        emergency_requests: emergencyRequests[0].total
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Database error.', error: error.message });
  }
};

module.exports = {
  getAllUsers,
  getPendingUsers,
  approveUser,
  revokeUser,
  getAllDonors,
  getDashboardStats
};