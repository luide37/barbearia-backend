const { mapPrismaError } = require('../utils/prismaErrors');

function errorMiddleware(err, req, res, next) {
  const prismaMapped = mapPrismaError(err);
  const status = prismaMapped?.status || (typeof err.status === 'number' ? err.status : 500);
  const message =
    prismaMapped?.message ||
    err.message ||
    (status === 500 ? 'Erro interno do servidor' : 'Erro');

  if (process.env.NODE_ENV === 'development') {
    // Log detalhado no dev
    // eslint-disable-next-line no-console
    console.error(err);
  }

  res.status(status).json({
    success: false,
    message,
    data: process.env.NODE_ENV === 'development' ? { stack: err.stack } : null,
  });
}

module.exports = { errorMiddleware };

