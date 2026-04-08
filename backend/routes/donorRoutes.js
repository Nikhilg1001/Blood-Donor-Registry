const express = require('express');
const router = express.Router();
const {
  registerDonor,
  getDonorProfile,
  updateAvailability,
  getDonationHistory
} = require('../controllers/donorController');
const { verifyToken, verifyApproved } = require('../middleware/authMiddleware');

router.post('/register', verifyToken, verifyApproved, registerDonor);
router.get('/profile', verifyToken, verifyApproved, getDonorProfile);
router.put('/availability', verifyToken, verifyApproved, updateAvailability);
router.get('/history', verifyToken, verifyApproved, getDonationHistory);

module.exports = router;