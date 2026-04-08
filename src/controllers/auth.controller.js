const { z } = require('zod');
const authService = require('../services/auth.service');
const { success } = require('../utils/response');

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(4),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

async function registerClient(req, res, next) {
  try {
    const body = registerSchema.parse(req.body);
    const data = await authService.registerClient(body);
    return success(res, 'Cliente cadastrado com sucesso', data, 201);
  } catch (e) {
    return next(e);
  }
}

async function registerBarber(req, res, next) {
  try {
    const body = registerSchema.parse(req.body);
    const data = await authService.registerBarber(body);
    return success(res, 'Barbeiro cadastrado com sucesso', data, 201);
  } catch (e) {
    return next(e);
  }
}

async function login(req, res, next) {
  try {
    const body = loginSchema.parse(req.body);
    const data = await authService.login(body);
    return success(res, 'Login realizado com sucesso', data);
  } catch (e) {
    return next(e);
  }
}

async function me(req, res, next) {
  try {
    const data = await authService.me(req.auth.userId);
    return success(res, 'OK', data);
  } catch (e) {
    return next(e);
  }
}

module.exports = { registerClient, registerBarber, login, me };

