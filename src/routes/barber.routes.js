const express = require('express');
const barberController = require('../controllers/barber.controller');
const serviceController = require('../controllers/service.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/role.middleware');

const router = express.Router();

// Público: disponibilidade de um barbeiro
router.get('/:barberId/availability', barberController.availability);
// Público: serviços do barbeiro (conforme spec)
router.get('/:barberId/services', serviceController.listPublic);

// Barbeiro logado
router.use('/me', requireAuth, requireRole(['BARBER']));
router.get('/me/profile', barberController.getMyProfile);
router.put('/me/profile', barberController.updateMyProfile);

router.get('/me/business-hours', barberController.getBusinessHours);
router.put('/me/business-hours', barberController.putBusinessHours);

router.post('/me/blocked-slots', barberController.createBlockedSlot);
router.get('/me/blocked-slots', barberController.listBlockedSlots);
router.delete('/me/blocked-slots/:id', barberController.deleteBlockedSlot);

router.get('/me/appointments', barberController.myAppointments);

module.exports = router;

