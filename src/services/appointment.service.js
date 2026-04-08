const { prisma } = require('../config/prisma');
const { parseDateOnly, isPastDateTime, dayOfWeek } = require('../utils/date');
const { isWithinHours } = require('../utils/timeSlots');
const paymentService = require('./payment.service');

async function createAppointment(clientUserId, { barberProfileId, serviceId, appointmentDate, appointmentTime, notes }) {
  const dateOnly = parseDateOnly(appointmentDate);

  if (isPastDateTime(appointmentDate, appointmentTime)) {
    const err = new Error('Não é possível agendar no passado');
    err.status = 400;
    throw err;
  }

  const barber = await prisma.barberProfile.findUnique({
    where: { id: barberProfileId },
    include: { paymentConfig: true },
  });
  if (!barber || !barber.isActive) {
    const err = new Error('Barbeiro não encontrado ou inativo');
    err.status = 404;
    throw err;
  }

  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service || !service.isActive || service.barberProfileId !== barberProfileId) {
    const err = new Error('Serviço inválido para este barbeiro');
    err.status = 400;
    throw err;
  }

  const dow = dayOfWeek(appointmentDate);
  const bh = await prisma.businessHour.findUnique({
    where: { barberProfileId_dayOfWeek: { barberProfileId, dayOfWeek: dow } },
  });
  if (!bh || !bh.isOpen) {
    const err = new Error('Barbeiro não atende neste dia');
    err.status = 409;
    throw err;
  }
  if (!isWithinHours(appointmentTime, bh.startTime, bh.endTime)) {
    const err = new Error('Horário fora do expediente');
    err.status = 409;
    throw err;
  }

  const blocked = await prisma.blockedSlot.findFirst({
    where: { barberProfileId, date: dateOnly, time: appointmentTime },
  });
  if (blocked) {
    const err = new Error('Horário bloqueado');
    err.status = 409;
    throw err;
  }

  let apt;
  try {
    apt = await prisma.appointment.create({
      data: {
        userId: clientUserId,
        barberProfileId,
        serviceId,
        appointmentDate: dateOnly,
        appointmentTime,
        notes: notes || null,
        status: 'PENDING',
        paymentStatus: 'PENDING',
      },
      include: { service: true, user: true, barberProfile: true },
    });
  } catch (e) {
    if (e.code === 'P2002') {
      const err = new Error('Horário já ocupado');
      err.status = 409;
      throw err;
    }
    throw e;
  }

  // Se o barbeiro tiver MP configurado, cria preferência automaticamente
  let checkout = null;
  if (barber.paymentConfig?.isConfigured && barber.paymentConfig?.mercadoPagoAccessToken) {
    try {
      checkout = await paymentService.createCheckoutForAppointment(clientUserId, apt.id);
    } catch (_) {
      checkout = null;
    }
  }

  // Recarrega com preferenceId/externalReference se foi criado
  const aptFull = await prisma.appointment.findUnique({
    where: { id: apt.id },
    include: { service: true, user: true, barberProfile: true },
  });

  return { appointment: aptFull, checkout };
}

async function listMyAppointments(clientUserId) {
  return prisma.appointment.findMany({
    where: { userId: clientUserId },
    include: { service: true, barberProfile: true },
    orderBy: [{ appointmentDate: 'desc' }, { appointmentTime: 'desc' }],
  });
}

async function cancelAppointment(clientUserId, appointmentId) {
  const apt = await prisma.appointment.findUnique({ where: { id: appointmentId } });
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
  if (apt.status === 'COMPLETED') {
    const err = new Error('Não é possível cancelar um agendamento concluído');
    err.status = 400;
    throw err;
  }
  return prisma.appointment.update({
    where: { id: appointmentId },
    data: { status: 'CANCELLED' },
  });
}

async function rescheduleAppointment(clientUserId, appointmentId, { appointmentDate, appointmentTime }) {
  const apt = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: { barberProfile: true, service: true },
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
  if (apt.status === 'COMPLETED') {
    const err = new Error('Não é possível reagendar um agendamento concluído');
    err.status = 400;
    throw err;
  }

  if (isPastDateTime(appointmentDate, appointmentTime)) {
    const err = new Error('Não é possível agendar no passado');
    err.status = 400;
    throw err;
  }

  const dateOnly = parseDateOnly(appointmentDate);
  const dow = dayOfWeek(appointmentDate);
  const bh = await prisma.businessHour.findUnique({
    where: { barberProfileId_dayOfWeek: { barberProfileId: apt.barberProfileId, dayOfWeek: dow } },
  });
  if (!bh || !bh.isOpen) {
    const err = new Error('Barbeiro não atende neste dia');
    err.status = 409;
    throw err;
  }
  if (!isWithinHours(appointmentTime, bh.startTime, bh.endTime)) {
    const err = new Error('Horário fora do expediente');
    err.status = 409;
    throw err;
  }

  const blocked = await prisma.blockedSlot.findFirst({
    where: { barberProfileId: apt.barberProfileId, date: dateOnly, time: appointmentTime },
  });
  if (blocked) {
    const err = new Error('Horário bloqueado');
    err.status = 409;
    throw err;
  }

  try {
    const updated = await prisma.appointment.update({
      where: { id: appointmentId },
      data: { appointmentDate: dateOnly, appointmentTime },
      include: { service: true, barberProfile: true },
    });
    return updated;
  } catch (e) {
    if (e.code === 'P2002') {
      const err = new Error('Horário já ocupado');
      err.status = 409;
      throw err;
    }
    throw e;
  }
}

module.exports = {
  createAppointment,
  listMyAppointments,
  cancelAppointment,
  rescheduleAppointment,
};

