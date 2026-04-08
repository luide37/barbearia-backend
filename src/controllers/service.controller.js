const { z } = require('zod');
const serviceService = require('../services/service.service');
const { success } = require('../utils/response');

const createSchema = z.object({
  name: z.string().min(2),
  description: z.string().max(500).optional(),
  price: z.number().positive(),
  durationMinutes: z.number().int().min(10).max(240).optional(),
});

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().max(500).optional(),
  price: z.number().positive().optional(),
  durationMinutes: z.number().int().min(10).max(240).optional(),
});

async function create(req, res, next) {
  try {
    const body = createSchema.parse(req.body);
    const svc = await serviceService.createService(req.auth.userId, body);
    return success(res, 'Serviço criado', { service: svc }, 201);
  } catch (e) {
    return next(e);
  }
}

async function my(req, res, next) {
  try {
    const services = await serviceService.listMyServices(req.auth.userId);
    return success(res, 'OK', { services });
  } catch (e) {
    return next(e);
  }
}

async function update(req, res, next) {
  try {
    const body = updateSchema.parse(req.body);
    const svc = await serviceService.updateService(req.auth.userId, req.params.id, body);
    return success(res, 'Serviço atualizado', { service: svc });
  } catch (e) {
    return next(e);
  }
}

async function remove(req, res, next) {
  try {
    const svc = await serviceService.softDeleteService(req.auth.userId, req.params.id);
    return success(res, 'Serviço desativado', { service: svc });
  } catch (e) {
    return next(e);
  }
}

async function listPublic(req, res, next) {
  try {
    const services = await serviceService.listPublicByBarber(req.params.barberId);
    return success(res, 'OK', { services });
  } catch (e) {
    return next(e);
  }
}

module.exports = { create, my, update, remove, listPublic };

