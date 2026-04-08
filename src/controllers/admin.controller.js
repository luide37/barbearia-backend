const adminService = require('../services/admin.service');
const { success } = require('../utils/response');

async function users(req, res, next) {
  try {
    const users = await adminService.listUsers();
    return success(res, 'OK', { users });
  } catch (e) {
    return next(e);
  }
}

async function barbers(req, res, next) {
  try {
    const barbers = await adminService.listBarbers();
    return success(res, 'OK', { barbers });
  } catch (e) {
    return next(e);
  }
}

async function appointments(req, res, next) {
  try {
    const appointments = await adminService.listAppointments();
    return success(res, 'OK', { appointments });
  } catch (e) {
    return next(e);
  }
}

async function dashboard(req, res, next) {
  try {
    const data = await adminService.dashboard();
    return success(res, 'OK', data);
  } catch (e) {
    return next(e);
  }
}

module.exports = { users, barbers, appointments, dashboard };

