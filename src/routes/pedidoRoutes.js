const { Router } = require('express');
const ctrl = require('../controllers/pedidoController');
const { verifyToken, verifyRole } = require('../middlewares/auth');

const router = Router();
const admin = [verifyToken, verifyRole('administrador')];

router.post('/', ctrl.crearPedido);
router.get('/:id', ctrl.obtenerPedido);

router.get('/', admin, ctrl.obtenerPedidos);
router.patch('/:id/estado', admin, ctrl.cambiarEstadoPedido);

module.exports = router;
