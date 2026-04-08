const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getPendingUsers,
  approveUser,
  revokeUser,
  getAllDonors,
  getDashboardStats
} = require('../controllers/adminController');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');

router.get('/users', verifyToken, verifyAdmin, getAllUsers);
router.get('/users/pending', verifyToken, verifyAdmin, getPendingUsers);
router.put('/users/approve/:id', verifyToken, verifyAdmin, approveUser);
router.put('/users/revoke/:id', verifyToken, verifyAdmin, revokeUser);
router.get('/donors', verifyToken, verifyAdmin, getAllDonors);
router.get('/stats', verifyToken, verifyAdmin, getDashboardStats);

module.exports = router;