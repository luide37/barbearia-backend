const express = require('express');
const paymentController = require('../controllers/payment.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/role.middleware');

const router = express.Router();

// Barbeiro configura credenciais
router.get('/me/config', requireAuth, requireRole(['BARBER']), paymentController.getMyConfig);
router.put('/me/config', requireAuth, requireRole(['BARBER']), paymentController.putMyConfig);

// Cliente gera checkout para um agendamento
router.post(
  '/appointments/:appointmentId/checkout',
  requireAuth,
  requireRole(['CLIENT']),
  paymentController.checkout,
);

module.exports = router;

