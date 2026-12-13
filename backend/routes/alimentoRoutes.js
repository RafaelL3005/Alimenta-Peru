
const express = require('express');
const router = express.Router();

const alimentoController = require('../controllers/alimentoController');

const {
    verificarToken,
    verificarRol
} = require('../middlewares/authMiddleware');

// Proteger todas las rutas
router.use(verificarToken);
router.use(verificarRol('administrador'));

// CRUD de alimentos
router.get('/', alimentoController.listar);
router.get('/:id', alimentoController.obtener);
router.post('/', alimentoController.registrar);
router.put('/:id', alimentoController.actualizar);
router.delete('/:id', alimentoController.eliminar);

module.exports = router;
