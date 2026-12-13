
const express = require('express');
const router = express.Router();

const organizacionController = require('../controllers/organizacionController');

const {
    verificarToken,
    verificarRol
} = require('../middlewares/authMiddleware');

// Proteger todas las rutas
router.use(verificarToken);
router.use(verificarRol('administrador'));

// CRUD de organizaciones
router.get('/', organizacionController.listar);
router.get('/:id', organizacionController.obtener);
router.post('/', organizacionController.registrar);
router.put('/:id', organizacionController.actualizar);
router.delete('/:id', organizacionController.eliminar);

module.exports = router;
