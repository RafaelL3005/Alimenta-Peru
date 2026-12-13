
const express = require('express');
const router = express.Router();

const donanteController = require('../controllers/donanteController');

const {
    verificarToken,
    verificarRol
} = require('../middlewares/authMiddleware');

// Protección del módulo
router.use(verificarToken);
router.use(verificarRol('administrador'));

// CRUD de donantes
router.get('/', donanteController.listar);
router.get('/:id', donanteController.obtener);
router.post('/', donanteController.registrar);
router.put('/:id', donanteController.actualizar);
router.delete('/:id', donanteController.eliminar);

module.exports = router;
