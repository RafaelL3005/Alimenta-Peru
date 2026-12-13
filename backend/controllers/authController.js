
const Usuario = require('../models/usuarioModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// REGISTRAR USUARIO
const registrar = async (req, res) => {
    try {
        const { nombre, correo, password, rol } = req.body;

        if (!nombre || !correo || !password) {
            return res.status(400).json({
                mensaje: 'Todos los campos obligatorios deben completarse'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 8 caracteres'
            });
        }

        const correoNormalizado = correo.trim().toLowerCase();

        const usuarioExistente = await Usuario.buscarPorCorreo(
            correoNormalizado
        );

        if (usuarioExistente) {
            return res.status(409).json({
                mensaje: 'El correo ya se encuentra registrado'
            });
        }

        // El registro público no permite crear administradores
        const rolPermitido = ['donante', 'organizacion'];

        if (rol && !rolPermitido.includes(rol)) {
            return res.status(400).json({
                mensaje: 'Rol no permitido para el registro público'
            });
        }

        const nuevoRol = rol || 'organizacion';

        const passwordHash = await bcrypt.hash(password, 10);

        const id = await Usuario.registrar(
            nombre.trim(),
            correoNormalizado,
            passwordHash,
            nuevoRol
        );

        return res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            usuario: {
                id,
                nombre: nombre.trim(),
                correo: correoNormalizado,
                rol: nuevoRol
            }
        });

    } catch (error) {
        console.error('Error al registrar:', error);

        return res.status(500).json({
            mensaje: 'Error interno al registrar el usuario'
        });
    }
};

// INICIAR SESIÓN
const login = async (req, res) => {
    try {
        const { correo, password } = req.body;

        if (!correo || !password) {
            return res.status(400).json({
                mensaje: 'Ingrese su correo y contraseña'
            });
        }

        const correoNormalizado = correo.trim().toLowerCase();

        const usuario = await Usuario.buscarPorCorreo(
            correoNormalizado
        );

        if (!usuario) {
            return res.status(401).json({
                mensaje: 'Credenciales incorrectas'
            });
        }

        if (usuario.estado !== 'activo') {
            return res.status(403).json({
                mensaje: 'La cuenta se encuentra inactiva'
            });
        }

        const passwordValida = await bcrypt.compare(
            password,
            usuario.password
        );

        if (!passwordValida) {
            return res.status(401).json({
                mensaje: 'Credenciales incorrectas'
            });
        }

        const token = jwt.sign(
            {
                id: usuario.id,
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '8h'
            }
        );

        return res.json({
            mensaje: 'Inicio de sesión exitoso',
            token,
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                correo: usuario.correo,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error('Error al iniciar sesión:', error);

        return res.status(500).json({
            mensaje: 'Error interno al iniciar sesión'
        });
    }
};

// OBTENER PERFIL
const perfil = async (req, res) => {
    try {
        const usuario = await Usuario.buscarPorId(req.usuario.id);

        if (!usuario || usuario.estado !== 'activo') {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado o inactivo'
            });
        }

        return res.json({
            usuario
        });

    } catch (error) {
        console.error('Error al obtener perfil:', error);

        return res.status(500).json({
            mensaje: 'Error al obtener el perfil'
        });
    }
};

module.exports = {
    registrar,
    login,
    perfil
};
