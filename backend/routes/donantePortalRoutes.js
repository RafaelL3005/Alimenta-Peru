const express = require('express');
const router = express.Router();

const donantePortalController = require('../controllers/donantePortalController');

const {
    verificarToken,
    verificarRol
} = require('../middlewares/authMiddleware');

// Todas las rutas requieren autenticación
router.use(verificarToken);

// Solo pueden ingresar los usuarios con rol donante
router.use(verificarRol('donante'));

// Obtener perfil del donante
router.get('/perfil', donantePortalController.obtenerPerfil);

// Listar las donaciones del donante
router.get('/donaciones', donantePortalController.listarMisDonaciones);


router.get('/historial', donantePortalController.listarMiHistorial);

// Registrar una nueva donación
router.post('/donaciones', donantePortalController.registrarDonacion);

// Actualizar una donación propia
router.put('/donaciones/:id', donantePortalController.actualizarDonacion);

module.exports = router;