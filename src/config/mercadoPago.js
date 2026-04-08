const { MercadoPagoConfig, Preference, Payment } = require('mercadopago');

function createClient(accessToken) {
  if (!accessToken) {
    const err = new Error('Access token do Mercado Pago não configurado para este barbeiro');
    err.status = 400;
    throw err;
  }
  return new MercadoPagoConfig({
    accessToken,
    options: { timeout: 5000 },
  });
}

async function createPreference(accessToken, body) {
  const client = createClient(accessToken);
  const preference = new Preference(client);
  const res = await preference.create({ body });
  // SDK pode retornar `{ body: {...} }` ou direto
  return res && res.body ? res.body : res;
}

async function getPayment(accessToken, paymentId) {
  const client = createClient(accessToken);
  const payment = new Payment(client);
  const res = await payment.get({ id: String(paymentId) });
  return res && res.body ? res.body : res;
}

module.exports = { createPreference, getPayment };

