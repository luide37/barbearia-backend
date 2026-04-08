const express = require('express');
const adminController = require('../controllers/admin.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/role.middleware');

const router = express.Router();

router.use(requireAuth);
router.use(requireRole(['ADMIN']));

router.get('/users', adminController.users);
router.get('/barbers', adminController.barbers);
router.get('/appointments', adminController.appointments);
router.get('/dashboard', adminController.dashboard);

module.exports = router;

