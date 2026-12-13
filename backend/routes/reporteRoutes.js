
const express = require('express');
const router = express.Router();

const reporteController = require('../controllers/reporteController');

const {
    verificarToken,
    verificarRol
} = require('../middlewares/authMiddleware');

router.use(verificarToken);
router.use(verificarRol('administrador'));

router.get('/resumen', reporteController.obtenerResumen);

module.exports = router;
