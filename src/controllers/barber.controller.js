const { z } = require('zod');
const barberService = require('../services/barber.service');
const { success } = require('../utils/response');

const updateProfileSchema = z.object({
  displayName: z.string().min(2).optional(),
  phone: z.string().min(8).max(30).optional(),
  bio: z.string().max(500).optional(),
  avatarUrl: z.string().url().optional(),
  themeColor: z.string().min(4).max(16).optional(),
  premiumTheme: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

const businessHoursSchema = z
  .array(
    z.object({
      dayOfWeek: z.number().int().min(0).max(6),
      startTime: z.string().regex(/^\d{2}:\d{2}$/),
      endTime: z.string().regex(/^\d{2}:\d{2}$/),
      isOpen: z.boolean(),
    }),
  )
  .length(7);

const blockedSlotSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  reason: z.string().max(200).optional(),
});

async function getMyProfile(req, res, next) {
  try {
    const profile = await barberService.getMyBarberProfile(req.auth.userId);
    return success(res, 'OK', { profile });
  } catch (e) {
    return next(e);
  }
}

async function updateMyProfile(req, res, next) {
  try {
    const body = updateProfileSchema.parse(req.body);
    const profile = await barberService.updateMyBarberProfile(req.auth.userId, body);
    return success(res, 'Perfil atualizado', { profile });
  } catch (e) {
    return next(e);
  }
}

async function getBusinessHours(req, res, next) {
  try {
    const data = await barberService.getBusinessHours(req.auth.userId);
    return success(res, 'OK', data);
  } catch (e) {
    return next(e);
  }
}

async function putBusinessHours(req, res, next) {
  try {
    const body = businessHoursSchema.parse(req.body);
    const data = await barberService.putBusinessHours(req.auth.userId, body);
    return success(res, 'Horários atualizados', data);
  } catch (e) {
    return next(e);
  }
}

async function createBlockedSlot(req, res, next) {
  try {
    const body = blockedSlotSchema.parse(req.body);
    const slot = await barberService.createBlockedSlot(req.auth.userId, body);
    return success(res, 'Horário bloqueado', { slot }, 201);
  } catch (e) {
    return next(e);
  }
}

async function listBlockedSlots(req, res, next) {
  try {
    const slots = await barberService.listBlockedSlots(req.auth.userId);
    return success(res, 'OK', { slots });
  } catch (e) {
    return next(e);
  }
}

async function deleteBlockedSlot(req, res, next) {
  try {
    const data = await barberService.deleteBlockedSlot(req.auth.userId, req.params.id);
    return success(res, 'Bloqueio removido', data);
  } catch (e) {
    return next(e);
  }
}

async function myAppointments(req, res, next) {
  try {
    const appointments = await barberService.listMyAppointments(req.auth.userId);
    return success(res, 'OK', { appointments });
  } catch (e) {
    return next(e);
  }
}

async function availability(req, res, next) {
  try {
    const { barberId } = req.params;
    const { date } = req.query;
    const dateIso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).parse(date);
    const slots = await barberService.availabilityPublic(barberId, dateIso);
    return success(res, 'OK', { barberId, date: dateIso, slots });
  } catch (e) {
    return next(e);
  }
}

module.exports = {
  getMyProfile,
  updateMyProfile,
  getBusinessHours,
  putBusinessHours,
  createBlockedSlot,
  listBlockedSlots,
  deleteBlockedSlot,
  myAppointments,
  availability,
};

