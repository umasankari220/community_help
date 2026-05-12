const Review = require('../models/Review');
const Service = require('../models/Service');
const User = require('../models/User');
const Request = require('../models/Request');

// @desc    Get reviews
// @route   GET /api/reviews
// @route   GET /api/services/:serviceId/reviews
// @access  Public
exports.getReviews = async (req, res) => {
  try {
    let reviews;

    if (req.params.serviceId) {
      reviews = await Review.findAll({
        where: { serviceId: req.params.serviceId },
        include: [{ model: User, attributes: ['id', 'name'] }]
      });
    } else {
      reviews = await Review.findAll({
        include: [
          { model: Service, attributes: ['id', 'title'] },
          { model: User, attributes: ['id', 'name'] }
        ]
      });
    }

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Add review
// @route   POST /api/services/:serviceId/reviews
// @access  Private/User
exports.addReview = async (req, res) => {
  try {
    const serviceId = req.params.serviceId;
    const userId = req.user.id;

    const service = await Service.findByPk(serviceId);

    if (!service) {
      return res.status(404).json({ success: false, error: `No service with id ${serviceId}` });
    }

    // Check if user has a completed request for this service
    const completedRequest = await Request.findOne({
      where: {
        userId,
        serviceId,
        status: 'completed'
      }
    });

    if (!completedRequest) {
      return res.status(403).json({ success: false, error: 'You must complete the service before reviewing it' });
    }

    // Check if user already reviewed
    const existingReview = await Review.findOne({
      where: {
        userId,
        serviceId
      }
    });

    if (existingReview) {
      return res.status(400).json({ success: false, error: 'You have already reviewed this service' });
    }

    const { rating, comment } = req.body;
    const review = await Review.create({
      userId,
      serviceId,
      rating,
      comment
    });

    res.status(201).json({
      success: true,
      data: review,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
