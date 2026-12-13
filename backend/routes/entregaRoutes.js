
const express = require('express');
const router = express.Router();

const entregaController = require('../controllers/entregaController');

const {
    verificarToken,
    verificarRol
} = require('../middlewares/authMiddleware');

// Proteger todas las rutas
router.use(verificarToken);

// Solo el administrador puede gestionar las entregas
router.use(verificarRol('administrador'));

router.get('/', entregaController.listar);
router.get('/:id', entregaController.obtener);
router.post('/', entregaController.registrar);
router.delete('/:id', entregaController.eliminar);

module.exports = router;
