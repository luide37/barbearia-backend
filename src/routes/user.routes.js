const express = require('express');
const { requireAuth } = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/role.middleware');
const userController = require('../controllers/user.controller');

const router = express.Router();

router.use(requireAuth);
router.use(requireRole(['CLIENT', 'BARBER', 'ADMIN']));

router.put('/me', userController.updateMe);

module.exports = router;

