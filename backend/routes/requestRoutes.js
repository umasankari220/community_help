const express = require('express');
const {
  getRequests,
  createRequest,
  updateRequest,
} = require('../controllers/requestController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // Protect all request routes

router
  .route('/')
  .get(getRequests)
  .post(authorize('user'), createRequest);

router
  .route('/:id')
  .put(authorize('provider', 'admin'), updateRequest);

module.exports = router;
