const express = require('express');
const {
  getServices,
  getService,
  createService,
  updateService,
  deleteService,
  getMyServices,
} = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');


// Include other resource routers
const reviewRouter = require('./reviewRoutes');

const router = express.Router();

// Re-route into other resource routers
router.use('/:serviceId/reviews', reviewRouter);

// Must be before /:id to avoid conflict
router.get('/my', protect, authorize('provider', 'admin'), getMyServices);

router
  .route('/')
  .get(getServices)
  .post(protect, authorize('provider', 'admin'), upload.single('image'), createService);

router
  .route('/:id')
  .get(getService)
  .put(protect, authorize('provider', 'admin'), upload.single('image'), updateService)
  .delete(protect, authorize('provider', 'admin'), deleteService);

module.exports = router;
