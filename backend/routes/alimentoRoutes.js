
const express = require('express');
const router = express.Router();

const alimentoController = require('../controllers/alimentoController');

const {
    verificarToken,
    verificarRol
} = require('../middlewares/authMiddleware');

// Todas las rutas requieren autenticación
router.use(verificarToken);

// CONSULTAR ALIMENTOS
// Administrador: puede consultar todos.
router.get(
    '/',
    verificarRol('administrador', 'organizacion'),
    alimentoController.listar
);

router.get(
    '/:id',
    verificarRol('administrador', 'organizacion'),
    alimentoController.obtener
);

// REGISTRAR, ACTUALIZAR Y ELIMINAR
// Exclusivo del administrador
router.post(
    '/',
    verificarRol('administrador'),
    alimentoController.registrar
);

router.put(
    '/:id',
    verificarRol('administrador'),
    alimentoController.actualizar
);

router.delete(
    '/:id',
    verificarRol('administrador'),
    alimentoController.eliminar
);

module.exports = router;
