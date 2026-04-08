const { z } = require('zod');
const appointmentService = require('../services/appointment.service');
const { success } = require('../utils/response');

const createSchema = z.object({
  barberProfileId: z.string().min(5),
  serviceId: z.string().min(5),
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  appointmentTime: z.string().regex(/^\d{2}:\d{2}$/),
  notes: z.string().max(500).optional(),
});

const rescheduleSchema = z.object({
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  appointmentTime: z.string().regex(/^\d{2}:\d{2}$/),
});

async function create(req, res, next) {
  try {
    const body = createSchema.parse(req.body);
    const data = await appointmentService.createAppointment(req.auth.userId, body);
    return success(res, 'Agendamento criado com sucesso', data, 201);
  } catch (e) {
    return next(e);
  }
}

async function my(req, res, next) {
  try {
    const appointments = await appointmentService.listMyAppointments(req.auth.userId);
    return success(res, 'OK', { appointments });
  } catch (e) {
    return next(e);
  }
}

async function cancel(req, res, next) {
  try {
    const appointment = await appointmentService.cancelAppointment(req.auth.userId, req.params.id);
    return success(res, 'Agendamento cancelado', { appointment });
  } catch (e) {
    return next(e);
  }
}

async function reschedule(req, res, next) {
  try {
    const body = rescheduleSchema.parse(req.body);
    const appointment = await appointmentService.rescheduleAppointment(req.auth.userId, req.params.id, body);
    return success(res, 'Agendamento reagendado', { appointment });
  } catch (e) {
    return next(e);
  }
}

module.exports = { create, my, cancel, reschedule };

