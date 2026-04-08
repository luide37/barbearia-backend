const express = require('express');

const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const barberRoutes = require('./barber.routes');
const serviceRoutes = require('./service.routes');
const appointmentRoutes = require('./appointment.routes');
const adminRoutes = require('./admin.routes');
const paymentRoutes = require('./payment.routes');
const webhookRoutes = require('./webhook.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/barbers', barberRoutes);
router.use('/services', serviceRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/admin', adminRoutes);
router.use('/payments', paymentRoutes);
router.use('/webhooks', webhookRoutes);

module.exports = router;

