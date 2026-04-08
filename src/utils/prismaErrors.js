function mapPrismaError(e) {
  // Prisma known request error has `code` property.
  if (e && typeof e === 'object') {
    if (e.code === 'P2002') {
      return { status: 409, message: 'Conflito: registro duplicado' };
    }
    if (e.code === 'P2025') {
      return { status: 404, message: 'Registro não encontrado' };
    }
  }
  return null;
}

module.exports = { mapPrismaError };

