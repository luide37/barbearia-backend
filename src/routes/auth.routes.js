const express = require('express');
const authController = require('../controllers/auth.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

// Auth
router.post('/register/client', authController.registerClient);
router.post('/register/barber', authController.registerBarber);
router.post('/login', authController.login);
router.get('/me', requireAuth, authController.me);

module.exports = router;

