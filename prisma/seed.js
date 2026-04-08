/**
 * Seed opcional (idempotente):
 * - 1 admin
 * - 1 barbeiro + perfil
 * - 1 cliente
 * - serviços para o barbeiro
 * - horários padrão (segunda a sábado)
 *
 * Rodar:
 *   npm run seed
 */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function upsertUser({ name, email, password, role, phone }) {
  const emailNorm = email.toLowerCase();
  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.upsert({
    where: { email: emailNorm },
    create: {
      name,
      email: emailNorm,
      passwordHash,
      role,
      phone: phone || null,
    },
    update: {
      name,
      role,
      phone: phone || null,
    },
  });

  return user;
}

async function ensureAdminProfile(userId) {
  const exists = await prisma.adminProfile.findUnique({ where: { userId } });
  if (!exists) {
    await prisma.adminProfile.create({ data: { userId } });
  }
}

async function ensureBarberProfile(userId, displayName, phone) {
  const exists = await prisma.barberProfile.findUnique({ where: { userId } });
  if (exists) return exists;
  return prisma.barberProfile.create({
    data: {
      userId,
      displayName,
      phone: phone || null,
      premiumTheme: true,
      isActive: true,
    },
  });
}

async function seedBusinessHours(barberProfileId) {
  // segunda a sábado (1..6) aberto 08:00–18:00, domingo fechado
  const hours = [
    { dayOfWeek: 0, startTime: '08:00', endTime: '18:00', isOpen: false },
    { dayOfWeek: 1, startTime: '08:00', endTime: '18:00', isOpen: true },
    { dayOfWeek: 2, startTime: '08:00', endTime: '18:00', isOpen: true },
    { dayOfWeek: 3, startTime: '08:00', endTime: '18:00', isOpen: true },
    { dayOfWeek: 4, startTime: '08:00', endTime: '18:00', isOpen: true },
    { dayOfWeek: 5, startTime: '08:00', endTime: '18:00', isOpen: true },
    { dayOfWeek: 6, startTime: '08:00', endTime: '18:00', isOpen: true },
  ];

  const ops = hours.map((h) =>
    prisma.businessHour.upsert({
      where: {
        barberProfileId_dayOfWeek: { barberProfileId, dayOfWeek: h.dayOfWeek },
      },
      create: { barberProfileId, ...h },
      update: { startTime: h.startTime, endTime: h.endTime, isOpen: h.isOpen },
    }),
  );

  await prisma.$transaction(ops);
}

async function seedServices(barberProfileId) {
  const services = [
    { name: 'Corte de Cabelo', price: 35, durationMinutes: 45 },
    { name: 'Barba', price: 25, durationMinutes: 30 },
    { name: 'Corte + Barba', price: 55, durationMinutes: 60 },
    { name: 'Sobrancelha', price: 15, durationMinutes: 20 },
  ];

  for (const s of services) {
    const exists = await prisma.service.findFirst({
      where: { barberProfileId, name: s.name },
    });
    if (!exists) {
      // eslint-disable-next-line no-await-in-loop
      await prisma.service.create({
        data: {
          barberProfileId,
          name: s.name,
          price: s.price,
          durationMinutes: s.durationMinutes,
          isActive: true,
        },
      });
    }
  }
}

async function main() {
  const admin = await upsertUser({
    name: 'Admin Barbearia',
    email: 'admin@barbearia.com',
    password: 'admin123',
    role: 'ADMIN',
  });
  await ensureAdminProfile(admin.id);

  const barber = await upsertUser({
    name: 'Barbeiro Lucas',
    email: 'barber@barbearia.com',
    password: 'barber123',
    role: 'BARBER',
    phone: '11999999999',
  });
  const barberProfile = await ensureBarberProfile(barber.id, 'Barbeiro Lucas', barber.phone);

  await upsertUser({
    name: 'Cliente Teste',
    email: 'cliente@barbearia.com',
    password: 'cliente123',
    role: 'CLIENT',
  });

  await seedBusinessHours(barberProfile.id);
  await seedServices(barberProfile.id);

  // eslint-disable-next-line no-console
  console.log('Seed concluído.');
  // eslint-disable-next-line no-console
  console.log('Admin: admin@barbearia.com / admin123');
  // eslint-disable-next-line no-console
  console.log('Barber: barber@barbearia.com / barber123');
  // eslint-disable-next-line no-console
  console.log('Client: cliente@barbearia.com / cliente123');
}

main()
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

