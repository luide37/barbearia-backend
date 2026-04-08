require('dotenv').config();

function env(name, fallback) {
  const v = process.env[name];
  if (v === undefined || v === null || v === '') return fallback;
  return v;
}

function required(name) {
  const v = process.env[name];
  if (!v) {
    const err = new Error(`Variável de ambiente ausente: ${name}`);
    err.status = 500;
    throw err;
  }
  return v;
}

module.exports = {
  env,
  required,
  port: parseInt(env('PORT', '3000'), 10),
  nodeEnv: env('NODE_ENV', 'development'),
  databaseUrl: env('DATABASE_URL', ''),
  directUrl: env('DIRECT_URL', ''),
  jwtSecret: env('JWT_SECRET', 'dev-only-change-me'),
  webhookBaseUrl: env('WEBHOOK_BASE_URL', 'http://localhost:3000'),
  frontendSuccessUrl: env('FRONTEND_SUCCESS_URL', 'http://localhost:3000/success'),
  frontendFailureUrl: env('FRONTEND_FAILURE_URL', 'http://localhost:3000/failure'),
  frontendPendingUrl: env('FRONTEND_PENDING_URL', 'http://localhost:3000/pending'),
};

