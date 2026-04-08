const { prisma } = require('../config/prisma');
const { parseDateOnly, dayOfWeek } = require('../utils/date');
const { generateTimeSlots } = require('../utils/timeSlots');

async function getMyBarberProfile(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { barberProfile: true },
  });
  if (!user || !user.barberProfile) {
    const err = new Error('Perfil de barbeiro não encontrado');
    err.status = 404;
    throw err;
  }
  return user.barberProfile;
}

async function updateMyBarberProfile(userId, data) {
  const profile = await getMyBarberProfile(userId);
  return prisma.barberProfile.update({
    where: { id: profile.id },
    data: {
      displayName: data.displayName ?? undefined,
      phone: data.phone ?? undefined,
      bio: data.bio ?? undefined,
      avatarUrl: data.avatarUrl ?? undefined,
      themeColor: data.themeColor ?? undefined,
      premiumTheme: data.premiumTheme ?? undefined,
      isActive: data.isActive ?? undefined,
    },
  });
}

async function getBusinessHours(userId) {
  const profile = await getMyBarberProfile(userId);
  const hours = await prisma.businessHour.findMany({
    where: { barberProfileId: profile.id },
    orderBy: { dayOfWeek: 'asc' },
  });
  return { barberProfileId: profile.id, hours };
}

async function putBusinessHours(userId, hoursArray) {
  const profile = await getMyBarberProfile(userId);

  // Upsert por dayOfWeek
  const ops = hoursArray.map((h) =>
    prisma.businessHour.upsert({
      where: {
        barberProfileId_dayOfWeek: { barberProfileId: profile.id, dayOfWeek: h.dayOfWeek },
      },
      create: {
        barberProfileId: profile.id,
        dayOfWeek: h.dayOfWeek,
        startTime: h.startTime,
        endTime: h.endTime,
        isOpen: h.isOpen,
      },
      update: {
        startTime: h.startTime,
        endTime: h.endTime,
        isOpen: h.isOpen,
      },
    }),
  );

  await prisma.$transaction(ops);
  return getBusinessHours(userId);
}

async function createBlockedSlot(userId, { date, time, reason }) {
  const profile = await getMyBarberProfile(userId);
  const day = parseDateOnly(date);
  try {
    return await prisma.blockedSlot.create({
      data: {
        barberProfileId: profile.id,
        date: day,
        time,
        reason: reason || null,
      },
    });
  } catch (e) {
    if (e.code === 'P2002') {
      const err = new Error('Este horário já está bloqueado');
      err.status = 409;
      throw err;
    }
    throw e;
  }
}

async function listBlockedSlots(userId) {
  const profile = await getMyBarberProfile(userId);
  return prisma.blockedSlot.findMany({
    where: { barberProfileId: profile.id },
    orderBy: [{ date: 'desc' }, { time: 'asc' }],
  });
}

async function deleteBlockedSlot(userId, id) {
  const profile = await getMyBarberProfile(userId);
  const slot = await prisma.blockedSlot.findUnique({ where: { id } });
  if (!slot || slot.barberProfileId !== profile.id) {
    const err = new Error('Bloqueio não encontrado');
    err.status = 404;
    throw err;
  }
  await prisma.blockedSlot.delete({ where: { id } });
  return { ok: true };
}

async function listMyAppointments(userId) {
  const profile = await getMyBarberProfile(userId);
  const rows = await prisma.appointment.findMany({
    where: { barberProfileId: profile.id },
    include: { service: true, user: true },
    orderBy: [{ appointmentDate: 'asc' }, { appointmentTime: 'asc' }],
  });
  return rows;
}

async function availabilityPublic(barberProfileId, dateIso) {
  const day = parseDateOnly(dateIso);
  const dow = dayOfWeek(dateIso);

  const barber = await prisma.barberProfile.findUnique({
    where: { id: barberProfileId },
  });
  if (!barber || !barber.isActive) {
    const err = new Error('Barbeiro não encontrado ou inativo');
    err.status = 404;
    throw err;
  }

  const bh = await prisma.businessHour.findUnique({
    where: { barberProfileId_dayOfWeek: { barberProfileId, dayOfWeek: dow } },
  });
  if (!bh || !bh.isOpen) {
    return [];
  }

  const allSlots = generateTimeSlots(bh.startTime, bh.endTime, 30);

  const blocked = await prisma.blockedSlot.findMany({
    where: { barberProfileId, date: day },
    select: { time: true },
  });
  const blockedSet = new Set(blocked.map((b) => b.time));

  const busy = await prisma.appointment.findMany({
    where: {
      barberProfileId,
      appointmentDate: day,
      status: { not: 'CANCELLED' },
    },
    select: { appointmentTime: true },
  });
  const busySet = new Set(busy.map((b) => b.appointmentTime));

  return allSlots.filter((t) => !blockedSet.has(t) && !busySet.has(t));
}

module.exports = {
  getMyBarberProfile,
  updateMyBarberProfile,
  getBusinessHours,
  putBusinessHours,
  createBlockedSlot,
  listBlockedSlots,
  deleteBlockedSlot,
  listMyAppointments,
  availabilityPublic,
};

