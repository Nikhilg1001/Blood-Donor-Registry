const db = require('../config/db');

const allowedUrgencies = ['normal', 'urgent', 'emergency'];
const allowedStatuses = ['pending', 'fulfilled', 'cancelled'];

const createRequest = async (req, res) => {
  try {
    const { blood_group, units_needed, hospital_name, location, urgency, notes } = req.body;
    const requesterId = req.user.id;

    if (!blood_group || !hospital_name || !location) {
      return res.status(400).json({ message: 'Please fill all required fields.' });
    }

    if (units_needed && Number(units_needed) < 1) {
      return res.status(400).json({ message: 'units_needed must be at least 1.' });
    }

    const finalUrgency = urgency || 'normal';
    if (!allowedUrgencies.includes(finalUrgency)) {
      return res.status(400).json({ message: 'Invalid urgency value.' });
    }

    const [result] = await db.execute(
      `INSERT INTO blood_requests
       (requester_id, blood_group, units_needed, hospital_name, location, urgency, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        requesterId,
        blood_group,
        units_needed || 1,
        hospital_name,
        location,
        finalUrgency,
        notes || null
      ]
    );

    const [admins] = await db.execute(`SELECT id FROM users WHERE role = 'admin'`);

    await Promise.all(
      admins.map((admin) =>
        db.execute(
          `INSERT INTO notifications (user_id, message) VALUES (?, ?)`,
          [admin.id, `New blood request for ${blood_group} - ${finalUrgency} urgency at ${hospital_name}`]
        )
      )
    );

    return res.status(201).json({
      message: 'Blood request submitted successfully!',
      id: result.insertId
    });
  } catch (error) {
    return res.status(500).json({ message: 'Request failed.', error: error.message });
  }
};

const getMyRequests = async (req, res) => {
  try {
    const [requests] = await db.execute(
      `SELECT * FROM blood_requests WHERE requester_id = ? ORDER BY created_at DESC`,
      [req.user.id]
    );

    return res.status(200).json({ requests });
  } catch (error) {
    return res.status(500).json({ message: 'Database error.', error: error.message });
  }
};

const cancelRequest = async (req, res) => {
  try {
    const [result] = await db.execute(
      `UPDATE blood_requests
       SET status = 'cancelled'
       WHERE id = ? AND requester_id = ? AND status = 'pending'`,
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(400).json({ message: 'Request not found or already processed.' });
    }

    return res.status(200).json({ message: 'Request cancelled successfully!' });
  } catch (error) {
    return res.status(500).json({ message: 'Database error.', error: error.message });
  }
};

const getAllRequests = async (req, res) => {
  try {
    const [requests] = await db.execute(
      `SELECT br.*, u.full_name, u.email, u.phone
       FROM blood_requests br
       JOIN users u ON br.requester_id = u.id
       ORDER BY br.created_at DESC`
    );

    return res.status(200).json({ requests });
  } catch (error) {
    return res.status(500).json({ message: 'Database error.', error: error.message });
  }
};

const updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const [updateResult] = await db.execute(
      `UPDATE blood_requests SET status = ? WHERE id = ?`,
      [status, req.params.id]
    );

    if (updateResult.affectedRows === 0) {
      return res.status(404).json({ message: 'Request not found.' });
    }

    const [requests] = await db.execute(
      `SELECT requester_id, blood_group FROM blood_requests WHERE id = ?`,
      [req.params.id]
    );

    if (requests.length > 0) {
      await db.execute(
        `INSERT INTO notifications (user_id, message) VALUES (?, ?)`,
        [requests[0].requester_id, `Your blood request for ${requests[0].blood_group} has been marked as ${status}.`]
      );
    }

    return res.status(200).json({ message: `Request status updated to ${status}.` });
  } catch (error) {
    return res.status(500).json({ message: 'Database error.', error: error.message });
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  cancelRequest,
  getAllRequests,
  updateRequestStatus
};