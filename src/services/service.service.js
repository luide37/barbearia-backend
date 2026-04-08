const { prisma } = require('../config/prisma');

async function getMyBarberProfileId(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { barberProfile: true },
  });
  if (!user?.barberProfile) {
    const err = new Error('Perfil de barbeiro não encontrado');
    err.status = 404;
    throw err;
  }
  return user.barberProfile.id;
}

async function createService(userId, { name, description, price, durationMinutes }) {
  const barberProfileId = await getMyBarberProfileId(userId);
  return prisma.service.create({
    data: {
      barberProfileId,
      name: name.trim(),
      description: description || null,
      price,
      durationMinutes: durationMinutes ?? 60,
      isActive: true,
    },
  });
}

async function listMyServices(userId) {
  const barberProfileId = await getMyBarberProfileId(userId);
  return prisma.service.findMany({
    where: { barberProfileId },
    orderBy: { createdAt: 'desc' },
  });
}

async function updateService(userId, id, data) {
  const barberProfileId = await getMyBarberProfileId(userId);
  const svc = await prisma.service.findUnique({ where: { id } });
  if (!svc || svc.barberProfileId !== barberProfileId) {
    const err = new Error('Serviço não encontrado');
    err.status = 404;
    throw err;
  }
  return prisma.service.update({
    where: { id },
    data: {
      name: data.name !== undefined ? data.name.trim() : undefined,
      description: data.description !== undefined ? (data.description || null) : undefined,
      price: data.price !== undefined ? data.price : undefined,
      durationMinutes: data.durationMinutes !== undefined ? data.durationMinutes : undefined,
      isActive: data.isActive !== undefined ? data.isActive : undefined,
    },
  });
}

async function softDeleteService(userId, id) {
  return updateService(userId, id, { isActive: false });
}

async function listPublicByBarber(barberProfileId) {
  const barber = await prisma.barberProfile.findUnique({ where: { id: barberProfileId } });
  if (!barber || !barber.isActive) {
    const err = new Error('Barbeiro não encontrado ou inativo');
    err.status = 404;
    throw err;
  }
  return prisma.service.findMany({
    where: { barberProfileId, isActive: true },
    orderBy: { name: 'asc' },
  });
}

module.exports = {
  createService,
  listMyServices,
  updateService,
  softDeleteService,
  listPublicByBarber,
};

