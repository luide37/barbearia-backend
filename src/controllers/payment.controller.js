const { z } = require('zod');
const paymentService = require('../services/payment.service');
const { success } = require('../utils/response');

const putConfigSchema = z.object({
  mercadoPagoAccessToken: z.string().min(10).optional(),
  mercadoPagoPublicKey: z.string().min(5).optional(),
  mercadoPagoUserId: z.string().min(1).optional(),
});

async function getMyConfig(req, res, next) {
  try {
    const cfg = await paymentService.getMyPaymentConfig(req.auth.userId);
    return success(res, 'OK', { config: cfg });
  } catch (e) {
    return next(e);
  }
}

async function putMyConfig(req, res, next) {
  try {
    const body = putConfigSchema.parse(req.body);
    const cfg = await paymentService.putMyPaymentConfig(req.auth.userId, body);
    return success(res, 'Configuração atualizada', { config: cfg });
  } catch (e) {
    return next(e);
  }
}

async function checkout(req, res, next) {
  try {
    const { appointmentId } = req.params;
    const data = await paymentService.createCheckoutForAppointment(req.auth.userId, appointmentId);
    return success(res, 'Checkout criado', data);
  } catch (e) {
    return next(e);
  }
}

module.exports = { getMyConfig, putMyConfig, checkout };

