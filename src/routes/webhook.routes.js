const express = require('express');
const webhookController = require('../controllers/webhook.controller');

const router = express.Router();

// Público (Mercado Pago)
router.post('/mercadopago', webhookController.mercadoPago);
router.get('/mercadopago', webhookController.mercadoPago);

module.exports = router;

