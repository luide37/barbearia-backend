const { prisma } = require('../config/prisma');

async function listUsers() {
  return prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, name: true, email: true, role: true, phone: true, createdAt: true },
  });
}

async function listBarbers() {
  return prisma.barberProfile.findMany({
    include: {
      user: { select: { id: true, name: true, email: true, phone: true } },
      paymentConfig: { select: { isConfigured: true, mercadoPagoUserId: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

async function listAppointments() {
  return prisma.appointment.findMany({
    include: {
      user: { select: { id: true, name: true, email: true } },
      barberProfile: { select: { id: true, displayName: true, isActive: true } },
      service: true,
    },
    orderBy: [{ appointmentDate: 'desc' }, { appointmentTime: 'desc' }],
  });
}

async function dashboard() {
  const [totalUsers, totalClients, totalBarbers, totalAppointments, paid, pending, cancelled] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'CLIENT' } }),
      prisma.user.count({ where: { role: 'BARBER' } }),
      prisma.appointment.count(),
      prisma.appointment.count({ where: { status: 'PAID' } }),
      prisma.appointment.count({ where: { status: 'PENDING' } }),
      prisma.appointment.count({ where: { status: 'CANCELLED' } }),
    ]);

  return {
    totalUsers,
    totalClients,
    totalBarbers,
    totalAppointments,
    totalAppointmentsPaid: paid,
    totalAppointmentsPending: pending,
    totalAppointmentsCancelled: cancelled,
  };
}

module.exports = { listUsers, listBarbers, listAppointments, dashboard };

