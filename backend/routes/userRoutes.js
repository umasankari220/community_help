const express = require('express');
const { getMe, updateProfile, getUsers, deleteUser, getStats, changePassword, getMyStats } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // All routes below this need protection

router.get('/me', getMe);
router.put('/profile', updateProfile);
router.put('/password', changePassword);
router.get('/my-stats', authorize('provider'), getMyStats);

// Admin only routes
router.get('/stats', authorize('admin'), getStats);
router.get('/', authorize('admin'), getUsers);
router.delete('/:id', authorize('admin'), deleteUser);

module.exports = router;
