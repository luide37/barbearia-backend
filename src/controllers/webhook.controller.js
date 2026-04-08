const paymentService = require('../services/payment.service');
const { success } = require('../utils/response');

/**
 * Webhook Mercado Pago
 * MP pode enviar `data.id` (paymentId) em query/body. Aqui extraímos e processamos.
 */
async function mercadoPago(req, res, next) {
  try {
    const paymentId =
      req.body?.data?.id ||
      req.body?.id ||
      req.query?.['data.id'] ||
      req.query?.id;

    if (!paymentId) {
      return success(res, 'Webhook recebido (sem paymentId)', { received: true });
    }

    const result = await paymentService.webhookMercadoPago({ paymentId: String(paymentId) });
    return success(res, 'Webhook processado', result);
  } catch (e) {
    return next(e);
  }
}

module.exports = { mercadoPago };

