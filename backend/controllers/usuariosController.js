
const Usuario = require('../models/usuarioModel');
const bcrypt = require('bcryptjs');

// LISTAR USUARIOS
const listar = async (req, res) => {
    try {
        const usuarios = await Usuario.listar();

        res.json({
            total: usuarios.length,
            usuarios
        });
    } catch (error) {
        console.error('Error al listar usuarios:', error);
        res.status(500).json({
            mensaje: 'Error al obtener los usuarios'
        });
    }
};

// OBTENER USUARIO POR ID
const obtener = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID inválido'
            });
        }

        const usuario = await Usuario.buscarPorId(id);

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        res.json({ usuario });
    } catch (error) {
        console.error('Error al obtener usuario:', error);
        res.status(500).json({
            mensaje: 'Error al obtener el usuario'
        });
    }
};

// REGISTRAR USUARIO
const registrar = async (req, res) => {
    try {
        const { nombre, correo, password, rol } = req.body;

        if (!nombre || !correo || !password || !rol) {
            return res.status(400).json({
                mensaje: 'Complete todos los campos'
            });
        }

        const nombreLimpio = nombre.trim();
        const correoNormalizado = correo.trim().toLowerCase();
        const rolesPermitidos = [
            'administrador',
            'donante',
            'organizacion'
        ];

        if (!nombreLimpio ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoNormalizado)) {
            return res.status(400).json({
                mensaje: 'Nombre o correo inválido'
            });
        }

        if (!rolesPermitidos.includes(rol)) {
            return res.status(400).json({
                mensaje: 'Rol no válido'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 8 caracteres'
            });
        }

        const existente = await Usuario.buscarPorCorreo(correoNormalizado);

        if (existente) {
            return res.status(409).json({
                mensaje: 'El correo ya está registrado'
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const id = await Usuario.registrar(
            nombreLimpio,
            correoNormalizado,
            passwordHash,
            rol
        );

        res.status(201).json({
            mensaje: 'Usuario creado correctamente',
            usuario: {
                id,
                nombre: nombreLimpio,
                correo: correoNormalizado,
                rol
            }
        });
    } catch (error) {
        console.error('Error al registrar usuario:', error);
        res.status(500).json({
            mensaje: 'Error al registrar el usuario'
        });
    }
};

// ACTUALIZAR USUARIO
const actualizar = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { nombre, correo, password, rol, estado } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID inválido'
            });
        }

        if (!nombre || !correo || !rol || !estado) {
            return res.status(400).json({
                mensaje: 'Complete los campos obligatorios'
            });
        }

        const nombreLimpio = nombre.trim();
        const correoNormalizado = correo.trim().toLowerCase();

        const rolesPermitidos = [
            'administrador',
            'donante',
            'organizacion'
        ];

        const estadosPermitidos = ['activo', 'inactivo'];

        if (!nombreLimpio ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoNormalizado)) {
            return res.status(400).json({
                mensaje: 'Nombre o correo inválido'
            });
        }

        if (!rolesPermitidos.includes(rol) ||
            !estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: 'Rol o estado inválido'
            });
        }

        if (password && password.length < 8) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 8 caracteres'
            });
        }

        const usuarioActual = await Usuario.buscarPorId(id);

        if (!usuarioActual) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        const correoExistente = await Usuario.buscarPorCorreo(
            correoNormalizado
        );

        if (correoExistente && correoExistente.id !== id) {
            return res.status(409).json({
                mensaje: 'El correo pertenece a otro usuario'
            });
        }

        if (
            id === req.usuario.id &&
            (rol !== 'administrador' || estado !== 'activo')
        ) {
            return res.status(400).json({
                mensaje: 'No puedes cambiar tu propio rol ni desactivar tu cuenta'
            });
        }

        const passwordHash = password
            ? await bcrypt.hash(password, 10)
            : null;

        await Usuario.actualizar(
            id,
            nombreLimpio,
            correoNormalizado,
            rol,
            estado,
            passwordHash
        );

        res.json({
            mensaje: 'Usuario actualizado correctamente'
        });
    } catch (error) {
        console.error('Error al actualizar usuario:', error);
        res.status(500).json({
            mensaje: 'Error al actualizar el usuario'
        });
    }
};

// ELIMINAR USUARIO
const eliminar = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID inválido'
            });
        }

        if (id === req.usuario.id) {
            return res.status(400).json({
                mensaje: 'No puedes eliminar tu propia cuenta'
            });
        }

        const usuario = await Usuario.buscarPorId(id);

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        await Usuario.eliminar(id);

        res.json({
            mensaje: 'Usuario eliminado correctamente'
        });
    } catch (error) {
        console.error('Error al eliminar usuario:', error);
        res.status(500).json({
            mensaje: 'Error al eliminar el usuario'
        });
    }
};

module.exports = {
    listar,
    obtener,
    registrar,
    actualizar,
    eliminar
};
