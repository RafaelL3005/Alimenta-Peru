
const express = require('express');
const router = express.Router();

const solicitudController = require('../controllers/solicitudController');

const {
    verificarToken,
    verificarRol
} = require('../middlewares/authMiddleware');

// Todas las rutas requieren autenticación
router.use(verificarToken);

// Consultar solicitudes: administrador y organización
router.get(
    '/',
    verificarRol('administrador', 'organizacion'),
    solicitudController.listar
);

router.get(
    '/:id',
    verificarRol('administrador', 'organizacion'),
    solicitudController.obtener
);

// Registrar solicitudes: administrador y organización
router.post(
    '/',
    verificarRol('administrador', 'organizacion'),
    solicitudController.registrar
);

// Actualizar y eliminar: por ahora, solo administrador
router.put(
    '/:id',
    verificarRol('administrador'),
    solicitudController.actualizar
);

router.delete(
    '/:id',
    verificarRol('administrador'),
    solicitudController.eliminar
);

module.exports = router;
