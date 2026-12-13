
const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');

const {
    verificarToken
} = require('../middlewares/authMiddleware');

// Registrar usuario
router.post('/registro', authController.registrar);

// Iniciar sesión
router.post('/login', authController.login);

// Obtener perfil del usuario autenticado
router.get('/perfil', verificarToken, authController.perfil);

module.exports = router;
