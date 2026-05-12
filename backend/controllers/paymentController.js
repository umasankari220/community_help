const crypto = require('crypto');
const Razorpay = require('razorpay');
const Payment = require('../models/Payment');

function getRazorpayClient() {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (!key_id || !key_secret) {
    const err = new Error('Razorpay keys not configured (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET).');
    err.statusCode = 500;
    throw err;
  }

  return new Razorpay({ key_id, key_secret });
}

// @desc    Create Razorpay order
// @route   POST /api/payments/order
// @access  Private (any logged-in user)
exports.createOrder = async (req, res) => {
  try {
    const { currency = 'INR', requestId } = req.body;

    if (!requestId) {
      return res.status(400).json({ success: false, error: 'requestId is required to create an order' });
    }


    const RequestModel = require('../models/Request');
    const ServiceModel = require('../models/Service');
    
    const request = await RequestModel.findByPk(requestId);
    if (!request) {
      return res.status(404).json({ success: false, error: 'Request not found' });
    }

    const service = await ServiceModel.findByPk(request.serviceId);
    if (!service || !service.price) {
      return res.status(400).json({ success: false, error: 'Service does not have a valid price' });
    }

    // Extract first number from price string (e.g. "RS.250" or "500/hr")
    const priceMatch = String(service.price).match(/\d+(\.\d+)?/);
    const amt = priceMatch ? Number(priceMatch[0]) : 0;
    console.log(`Extracted price: ${service.price} -> ${amt}`);

    if (!Number.isFinite(amt) || amt <= 0) {
      return res.status(400).json({ success: false, error: 'Invalid service price' });
    }

    const razorpay = getRazorpayClient();
    const receipt = `r_${Date.now()}`; // max 40 chars — keep short

    const order = await razorpay.orders.create({
      amount: Math.round(amt * 100), // paise
      currency,
      receipt,
      notes: {
        userId: String(req.user.id),
        requestId: String(requestId),
      },
    });

    await Payment.create({
      userId: req.user.id,
      requestId: requestId,
      amount: order.amount,
      currency: order.currency,
      razorpayOrderId: order.id,
      status: 'created',
    });

    res.status(201).json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
      },
    });
  } catch (error) {
    console.error('Payment order creation error:', error);
    const status = error.statusCode || 400;
    res.status(status).json({ success: false, error: error.message });
  }
};

// @desc    Verify Razorpay payment signature and mark as paid
// @route   POST /api/payments/verify
// @access  Private (any logged-in user)
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, error: 'Missing Razorpay verification fields' });
    }

    const key_secret = process.env.RAZORPAY_KEY_SECRET;
    if (!key_secret) {
      return res.status(500).json({ success: false, error: 'Razorpay secret not configured' });
    }

    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', key_secret)
      .update(body)
      .digest('hex');

    const payment = await Payment.findOne({
      where: { razorpayOrderId: razorpay_order_id, userId: req.user.id }
    });

    if (!payment) {
        return res.status(404).json({ success: false, error: 'Payment not found' });
    }

    if (expectedSignature !== razorpay_signature) {
      await payment.update({
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        status: 'failed',
      });
      return res.status(400).json({ success: false, error: 'Invalid payment signature' });
    }

    await payment.update({
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      status: 'paid',
    });

    res.status(200).json({
      success: true,
      data: {
        id: payment.id,
        status: payment.status,
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
      },
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
