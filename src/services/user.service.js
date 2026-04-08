const { prisma } = require('../config/prisma');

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

async function updateMe(userId, { name, phone }) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      name: name !== undefined ? name.trim() : undefined,
      phone: phone !== undefined ? (phone ? phone.trim() : null) : undefined,
    },
  });
  return sanitizeUser(user);
}

module.exports = { updateMe, sanitizeUser };

