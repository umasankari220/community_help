const User = require('../models/User');

// @desc    Get current logged in user
// @route   GET /api/users/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });
    
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const fieldsToUpdate = {
        name: req.body.name,
        email: req.body.email,
        location: req.body.location
    };

    // Remove undefined fields
    Object.keys(fieldsToUpdate).forEach(key => fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]);

    const user = await User.findByPk(req.user.id);
    if (!user) {
        return res.status(404).json({ success: false, error: 'User not found' });
    }

    await user.update(fieldsToUpdate);

    const updatedUser = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    res.status(200).json({
      success: true,
      data: updatedUser,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
exports.getUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] }
    });
    
    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Get user stats
// @route   GET /api/users/stats
// @access  Private/Admin
exports.getStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    
    res.status(200).json({
      success: true,
      data: { totalUsers },
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Get platform stats
// @route   GET /api/users/stats
// @access  Private/Admin
exports.getStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalProviders = await User.count({ where: { role: 'provider' } });
    
    const Service = require('../models/Service');
    const totalServices = await Service.count();
    
    const Payment = require('../models/Payment');
    const totalRevenue = await Payment.sum('amount', { where: { status: 'paid' } }) || 0;

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalProviders,
        totalServices,
        totalRevenue: totalRevenue / 100, // convert paise to rupees
      },
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Get provider's own stats
// @route   GET /api/users/my-stats
// @access  Private/Provider
exports.getMyStats = async (req, res) => {
  try {
    const Service = require('../models/Service');
    const Request = require('../models/Request');
    const Payment = require('../models/Payment');
    const { Op } = require('sequelize');

    const totalServices = await Service.count({ where: { providerId: req.user.id } });

    const myServices = await Service.findAll({ where: { providerId: req.user.id }, attributes: ['id'] });
    const serviceIds = myServices.map((s) => s.id);

    const totalRequests = serviceIds.length
      ? await Request.count({ where: { serviceId: { [Op.in]: serviceIds } } })
      : 0;

    const completedJobs = serviceIds.length
      ? await Request.count({ where: { serviceId: { [Op.in]: serviceIds }, status: 'completed' } })
      : 0;

    const requestIds = serviceIds.length
      ? (await Request.findAll({ where: { serviceId: { [Op.in]: serviceIds } }, attributes: ['id'] })).map((r) => r.id)
      : [];

    const totalEarnings = requestIds.length
      ? (await Payment.sum('amount', { where: { requestId: { [Op.in]: requestIds }, status: 'paid' } }) || 0)
      : 0;

    res.status(200).json({
      success: true,
      data: {
        totalServices,
        totalRequests,
        completedJobs,
        totalEarnings: totalEarnings / 100,
      },
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Change password
// @route   PUT /api/users/password
// @access  Private
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, error: 'Please provide current and new password' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, error: 'New password must be at least 6 characters' });
    }

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Current password is incorrect' });
    }

    await user.update({ password: newPassword });

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    
    if (!user) {
        return res.status(404).json({ success: false, error: 'User not found' });
    }

    await user.destroy();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
