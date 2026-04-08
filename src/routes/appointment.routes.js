const express = require('express');
const appointmentController = require('../controllers/appointment.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/role.middleware');

const router = express.Router();

router.use(requireAuth);
router.use(requireRole(['CLIENT']));

router.post('/', appointmentController.create);
router.get('/my', appointmentController.my);
router.put('/:id/cancel', appointmentController.cancel);
router.put('/:id/reschedule', appointmentController.reschedule);

module.exports = router;

