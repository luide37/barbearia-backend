const express = require('express');
const serviceController = require('../controllers/service.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/role.middleware');

const router = express.Router();

// Público: serviços de um barbeiro
router.get('/barbers/:barberId/services', serviceController.listPublic);

// Barbeiro: CRUD
router.post('/', requireAuth, requireRole(['BARBER']), serviceController.create);
router.get('/my', requireAuth, requireRole(['BARBER']), serviceController.my);
router.put('/:id', requireAuth, requireRole(['BARBER']), serviceController.update);
router.delete('/:id', requireAuth, requireRole(['BARBER']), serviceController.remove);

module.exports = router;

