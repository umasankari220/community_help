const { Op } = require('sequelize');
const Request = require('../models/Request');
const Service = require('../models/Service');
const User = require('../models/User');

// @desc    Get requests
// @route   GET /api/requests
// @access  Private
exports.getRequests = async (req, res) => {
  try {
    let requests;

    // If user is provider, show requests for their services
    if (req.user.role === 'provider') {
      const services = await Service.findAll({ where: { providerId: req.user.id } });
      const serviceIds = services.map((service) => service.id);
      
      requests = await Request.findAll({
        where: { serviceId: { [Op.in]: serviceIds } },
        include: [
          { model: Service, attributes: ['id', 'title', 'category', 'location', 'price'] },
          { model: User, attributes: ['id', 'name', 'email', 'location'] }
        ]
      });
    } 
    // If user is regular user, show their own requests
    else if (req.user.role === 'user') {
      requests = await Request.findAll({
        where: { userId: req.user.id },
        include: [
          { model: Service, attributes: ['id', 'title', 'category', 'location', 'price', 'providerId'] }
        ]
      });
    }
    // If admin, show all
    else {
      requests = await Request.findAll({
        include: [
          { model: Service, attributes: ['id', 'title', 'category'] },
          { model: User, attributes: ['id', 'name', 'email'] }
        ]
      });
    }

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Create new request
// @route   POST /api/requests
// @access  Private/User
exports.createRequest = async (req, res) => {
  try {
    const { serviceId, description } = req.body;
    
    if (!serviceId || !description) {
      return res.status(400).json({ success: false, error: 'Please provide a serviceId and description' });
    }

    // Check if service exists
    const service = await Service.findByPk(serviceId);
    if (!service) {
      return res.status(404).json({ success: false, error: `No service with id ${serviceId}` });
    }

    const request = await Request.create({
      userId: req.user.id,
      serviceId,
      description,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      data: request,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Update request status
// @route   PUT /api/requests/:id
// @access  Private/Provider
exports.updateRequest = async (req, res) => {
  try {
    let request = await Request.findByPk(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, error: 'Request not found' });
    }

    // Only provider of the service or admin can update status
    const service = await Service.findByPk(request.serviceId);
    
    if (service.providerId.toString() !== req.user.id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'Not authorized to update this request' });
    }

    await request.update({ status: req.body.status });

    res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
