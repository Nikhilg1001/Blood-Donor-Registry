const express = require('express');
const router = express.Router();
const {
  createRequest,
  getMyRequests,
  cancelRequest,
  getAllRequests,
  updateRequestStatus
} = require('../controllers/requestController');
const { verifyToken, verifyApproved, verifyAdmin } = require('../middleware/authMiddleware');

router.post('/', verifyToken, verifyApproved, createRequest);
router.get('/my', verifyToken, verifyApproved, getMyRequests);
router.put('/cancel/:id', verifyToken, verifyApproved, cancelRequest);
router.get('/all', verifyToken, verifyAdmin, getAllRequests);
router.put('/status/:id', verifyToken, verifyAdmin, updateRequestStatus);

module.exports = router;