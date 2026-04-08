const { prisma } = require('../config/prisma');
const env = require('../config/env');
const { createPreference, getPayment } = require('../config/mercadoPago');

function maskToken(token) {
  if (!token) return null;
  if (token.length <= 8) return '********';
  return `${token.slice(0, 4)}...${token.slice(-4)}`;
}

async function getMyBarberProfile(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { barberProfile: true },
  });
  if (!user?.barberProfile) {
    const err = new Error('Perfil de barbeiro não encontrado');
    err.status = 404;
    throw err;
  }
  return user.barberProfile;
}

async function getMyPaymentConfig(userId) {
  const profile = await getMyBarberProfile(userId);
  const cfg = await prisma.barberPaymentConfig.findUnique({
    where: { barberProfileId: profile.id },
  });
  if (!cfg) {
    return {
      barberProfileId: profile.id,
      isConfigured: false,
      mercadoPagoAccessTokenMasked: null,
      mercadoPagoPublicKey: null,
      mercadoPagoUserId: null,
    };
  }
  return {
    barberProfileId: profile.id,
    isConfigured: cfg.isConfigured,
    mercadoPagoAccessTokenMasked: maskToken(cfg.mercadoPagoAccessToken),
    mercadoPagoPublicKey: cfg.mercadoPagoPublicKey,
    mercadoPagoUserId: cfg.mercadoPagoUserId,
  };
}

async function putMyPaymentConfig(userId, data) {
  const profile = await getMyBarberProfile(userId);

  const isConfigured = Boolean(data.mercadoPagoAccessToken);
  const cfg = await prisma.barberPaymentConfig.upsert({
    where: { barberProfileId: profile.id },
    create: {
      barberProfileId: profile.id,
      mercadoPagoAccessToken: data.mercadoPagoAccessToken || null,
      mercadoPagoPublicKey: data.mercadoPagoPublicKey || null,
      mercadoPagoUserId: data.mercadoPagoUserId || null,
      isConfigured,
    },
    update: {
      mercadoPagoAccessToken: data.mercadoPagoAccessToken || null,
      mercadoPagoPublicKey: data.mercadoPagoPublicKey || null,
      mercadoPagoUserId: data.mercadoPagoUserId || null,
      isConfigured,
    },
  });

  return {
    barberProfileId: cfg.barberProfileId,
    isConfigured: cfg.isConfigured,
    mercadoPagoAccessTokenMasked: maskToken(cfg.mercadoPagoAccessToken),
    mercadoPagoPublicKey: cfg.mercadoPagoPublicKey,
    mercadoPagoUserId: cfg.mercadoPagoUserId,
  };
}

async function createCheckoutForAppointment(clientUserId, appointmentId) {
  const apt = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: {
      user: true,
      barberProfile: { include: { paymentConfig: true } },
      service: true,
    },
  });

  if (!apt) {
    const err = new Error('Agendamento não encontrado');
    err.status = 404;
    throw err;
  }
  if (apt.userId !== clientUserId) {
    const err = new Error('Sem permissão');
    err.status = 403;
    throw err;
  }

  const token = apt.barberProfile.paymentConfig?.mercadoPagoAccessToken;
  if (!token) {
    const err = new Error('Barbeiro ainda não configurou Mercado Pago');
    err.status = 400;
    throw err;
  }

  const notificationUrl = `${env.webhookBaseUrl.replace(/\/$/, '')}/api/webhooks/mercadopago`;

  const prefBody = {
    items: [
      {
        id: apt.service.id,
        title: apt.service.name,
        quantity: 1,
        unit_price: Number(apt.service.price),
        currency_id: 'BRL',
      },
    ],
    payer: { email: apt.user.email },
    external_reference: apt.id,
    back_urls: {
      success: env.frontendSuccessUrl,
      failure: env.frontendFailureUrl,
      pending: env.frontendPendingUrl,
    },
    auto_return: 'approved',
    notification_url: notificationUrl,
  };

  const pref = await createPreference(token, prefBody);

  await prisma.appointment.update({
    where: { id: apt.id },
    data: {
      preferenceId: String(pref.id),
      externalReference: apt.id,
    },
  });

  return {
    preferenceId: pref.id,
    init_point: pref.init_point,
    sandbox_init_point: pref.sandbox_init_point,
  };
}

async function webhookMercadoPago({ paymentId }) {
  // Como cada barbeiro tem seu token, tentamos descobrir qual token consegue ler o pagamento.
  const configs = await prisma.barberPaymentConfig.findMany({
    where: { isConfigured: true, mercadoPagoAccessToken: { not: null } },
    select: {
      mercadoPagoAccessToken: true,
      barberProfileId: true,
    },
  });

  let payment = null;
  let matchedBarberProfileId = null;

  for (const cfg of configs) {
    try {
      // eslint-disable-next-line no-await-in-loop
      payment = await getPayment(cfg.mercadoPagoAccessToken, paymentId);
      matchedBarberProfileId = cfg.barberProfileId;
      break;
    } catch (_) {
      // ignora e tenta próximo token
    }
  }

  if (!payment) {
    // Não conseguimos consultar; ainda assim retornamos OK para evitar retries infinitos.
    return { ok: false, reason: 'payment_not_found_or_no_token' };
  }

  const externalRef = payment.external_reference;
  const status = payment.status;

  // Tentamos localizar appointment pelo external_reference (appointmentId) ou preferenceId
  const apt =
    (externalRef
      ? await prisma.appointment.findUnique({ where: { id: String(externalRef) } })
      : null) ||
    (payment.preference_id
      ? await prisma.appointment.findFirst({ where: { preferenceId: String(payment.preference_id) } })
      : null);

  if (!apt) {
    return { ok: false, reason: 'appointment_not_found' };
  }

  // Se achamos pelo token, garantimos coerência (barberProfileId)
  if (matchedBarberProfileId && apt.barberProfileId !== matchedBarberProfileId) {
    // Pode acontecer se outro token conseguir ler; evitamos atualizar incorreto.
    return { ok: false, reason: 'barber_mismatch' };
  }

  const update = {
    paymentId: String(payment.id),
  };

  if (status === 'approved') {
    update.paymentStatus = 'APPROVED';
    update.status = 'PAID';
  } else if (status === 'rejected') {
    update.paymentStatus = 'REJECTED';
  } else if (status === 'refunded') {
    update.paymentStatus = 'REFUNDED';
  } else {
    update.paymentStatus = 'PENDING';
  }

  await prisma.appointment.update({ where: { id: apt.id }, data: update });

  return { ok: true, status, appointmentId: apt.id };
}

module.exports = {
  getMyPaymentConfig,
  putMyPaymentConfig,
  createCheckoutForAppointment,
  webhookMercadoPago,
};

