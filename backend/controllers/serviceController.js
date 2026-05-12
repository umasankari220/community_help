const { Op } = require('sequelize');
const Service = require('../models/Service');
const User = require('../models/User');

function buildWhere(query) {
  const where = {};
  for (const [key, val] of Object.entries(query)) {
    if (val && typeof val === 'object') {
      const mapped = {};
      if (val.$in) mapped[Op.in] = val.$in.map(Number);
      if (val.$gt) mapped[Op.gt] = val.$gt;
      if (val.$gte) mapped[Op.gte] = val.$gte;
      if (val.$lt) mapped[Op.lt] = val.$lt;
      if (val.$lte) mapped[Op.lte] = val.$lte;
      where[key] = mapped;
    } else {
      where[key] = key === 'providerId' ? Number(val) : val;
    }
  }
  return where;
}

// @desc    Get provider's own services
// @route   GET /api/services/my
// @access  Private/Provider
exports.getMyServices = async (req, res) => {
  try {
    const services = await Service.findAll({ 
      where: { providerId: req.user.id },
      include: [{ model: User, attributes: ['id', 'name', 'email', 'location'] }]
    });
    res.status(200).json({ success: true, count: services.length, data: services });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Get all services
// @route   GET /api/services
// @access  Public
exports.getServices = async (req, res) => {
  try {
    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit'];

    // Loop over removeFields and delete them from reqQuery
    removeFields.forEach((param) => delete reqQuery[param]);

    // Create query string
    let queryStr = JSON.stringify(reqQuery);

    // Extract pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const offset = (page - 1) * limit;

    // Create operators ($gt, $gte, etc)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, (match) => `$${match}`);

    const where = buildWhere(JSON.parse(queryStr));

    // Finding resource
    const services = await Service.findAll({
      where,
      limit,
      offset,
      include: [{ model: User, attributes: ['id', 'name', 'email', 'location'] }]
    });

    res.status(200).json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Get single service
// @route   GET /api/services/:id
// @access  Public
exports.getService = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id, {
      include: [{ model: User, attributes: ['id', 'name', 'email', 'location'] }]
    });

    if (!service) {
      return res.status(404).json({ success: false, error: 'Service not found' });
    }

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Create new service
// @route   POST /api/services
// @access  Private/Provider
exports.createService = async (req, res) => {
  try {
    const { title, category, description, location, price } = req.body;

    let image = null;
    if (req.file) {
      image = `/uploads/${req.file.filename}`;
    } else if (req.body.image && typeof req.body.image === 'string' && req.body.image.startsWith('http')) {
      image = req.body.image;
    }

    const service = await Service.create({
      title,
      category,
      description,
      location,
      price,
      image,
      providerId: req.user.id,
    });

    res.status(201).json({
      success: true,
      data: service,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Update service
// @route   PUT /api/services/:id
// @access  Private/Provider
exports.updateService = async (req, res) => {
  try {
    let service = await Service.findByPk(req.params.id);

    if (!service) {
      return res.status(404).json({ success: false, error: 'Service not found' });
    }

    // Make sure user is service owner
    if (service.providerId.toString() !== req.user.id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'User not authorized to update this service' });
    }

    const { title, category, description, location, price } = req.body;
    const fields = {};
    if (title !== undefined) fields.title = title;
    if (category !== undefined) fields.category = category;
    if (description !== undefined) fields.description = description;
    if (location !== undefined) fields.location = location;
    if (price !== undefined) fields.price = price;

    if (req.file) {
      fields.image = `/uploads/${req.file.filename}`;
    } else if (req.body.image && typeof req.body.image === 'string' && req.body.image.startsWith('http')) {
      fields.image = req.body.image;
    }

    await service.update(fields);

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Delete service
// @route   DELETE /api/services/:id
// @access  Private/Provider, Admin
exports.deleteService = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);

    if (!service) {
      return res.status(404).json({ success: false, error: 'Service not found' });
    }

    // Make sure user is service owner
    if (service.providerId.toString() !== req.user.id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'User not authorized to delete this service' });
    }

    await service.destroy();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
