const { prisma } = require('../config/prisma');
const { hashPassword, comparePassword } = require('../utils/password');
const { signToken } = require('../utils/jwt');

function sanitizeUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    phone: u.phone,
    createdAt: u.createdAt,
  };
}

async function registerClient({ name, email, password, phone }) {
  const emailNorm = email.trim().toLowerCase();
  const exists = await prisma.user.findUnique({ where: { email: emailNorm } });
  if (exists) {
    const err = new Error('E-mail já cadastrado');
    err.status = 409;
    throw err;
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: emailNorm,
      passwordHash,
      role: 'CLIENT',
      phone: phone || null,
    },
  });

  const token = signToken({ userId: user.id, role: user.role });
  return { token, user: sanitizeUser(user) };
}

async function registerBarber({ name, email, password, phone }) {
  const emailNorm = email.trim().toLowerCase();
  const exists = await prisma.user.findUnique({ where: { email: emailNorm } });
  if (exists) {
    const err = new Error('E-mail já cadastrado');
    err.status = 409;
    throw err;
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: emailNorm,
      passwordHash,
      role: 'BARBER',
      phone: phone || null,
      barberProfile: {
        create: {
          displayName: name.trim(),
          phone: phone || null,
          premiumTheme: true,
          isActive: true,
        },
      },
    },
    include: { barberProfile: true },
  });

  const token = signToken({ userId: user.id, role: user.role });
  return { token, user: sanitizeUser(user), barberProfileId: user.barberProfile?.id };
}

async function login({ email, password }) {
  const emailNorm = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email: emailNorm },
    include: { barberProfile: true, adminProfile: true },
  });
  if (!user) {
    const err = new Error('Credenciais inválidas');
    err.status = 401;
    throw err;
  }

  const ok = await comparePassword(password, user.passwordHash);
  if (!ok) {
    const err = new Error('Credenciais inválidas');
    err.status = 401;
    throw err;
  }

  const token = signToken({ userId: user.id, role: user.role });
  return {
    token,
    user: sanitizeUser(user),
    barberProfileId: user.barberProfile?.id || null,
  };
}

async function me(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { barberProfile: true, adminProfile: true },
  });
  if (!user) {
    const err = new Error('Usuário não encontrado');
    err.status = 404;
    throw err;
  }
  return {
    user: sanitizeUser(user),
    barberProfile: user.barberProfile || null,
    adminProfile: user.adminProfile || null,
  };
}

module.exports = { registerClient, registerBarber, login, me };

