const express = require('express');
const router = express.Router();

const {
  getProfile,
  updateProfile,
  changePassword,
  getNotifications,
  markNotificationRead,
  searchDonors
} = require('../controllers/userController');

const { verifyToken, verifyApproved } = require('../middleware/authMiddleware');

router.get('/profile', verifyToken, verifyApproved, getProfile);
router.put('/profile', verifyToken, verifyApproved, updateProfile);
router.put('/change-password', verifyToken, verifyApproved, changePassword);
router.get('/notifications', verifyToken, verifyApproved, getNotifications);
router.put('/notifications/:id/read', verifyToken, verifyApproved, markNotificationRead);
router.get('/search-donors', verifyToken, verifyApproved, searchDonors);

module.exports = router;