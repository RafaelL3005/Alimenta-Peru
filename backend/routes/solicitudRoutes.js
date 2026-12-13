
const express = require('express');
const router = express.Router();

const solicitudController = require('../controllers/solicitudController');

const {
    verificarToken,
    verificarRol
} = require('../middlewares/authMiddleware');

// Todas las rutas requieren autenticación
router.use(verificarToken);

// Por ahora, solo el administrador puede gestionar solicitudes
router.use(verificarRol('administrador'));

router.get('/', solicitudController.listar);
router.get('/:id', solicitudController.obtener);
router.post('/', solicitudController.registrar);
router.put('/:id', solicitudController.actualizar);
router.delete('/:id', solicitudController.eliminar);

module.exports = router;
