
const express = require('express');
const router = express.Router();

const usuariosController = require('../controllers/usuariosController');

const {
    verificarToken,
    verificarRol
} = require('../middlewares/authMiddleware');

// Proteger todas las rutas del módulo
router.use(verificarToken);
router.use(verificarRol('administrador'));

// Rutas CRUD
router.get('/', usuariosController.listar);
router.get('/:id', usuariosController.obtener);
router.post('/', usuariosController.registrar);
router.put('/:id', usuariosController.actualizar);
router.delete('/:id', usuariosController.eliminar);

module.exports = router;
