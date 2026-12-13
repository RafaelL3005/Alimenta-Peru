
const Donante = require('../models/donanteModel');

// VALIDAR DATOS DEL DONANTE
const validarDatos = (tipoDonante, telefono, documento, direccion) => {
    const tiposPermitidos = ['persona', 'empresa'];

    if (!tiposPermitidos.includes(tipoDonante)) {
        return 'El tipo de donante debe ser persona o empresa';
    }

    if (!telefono || !/^[0-9+\-\s()]{7,20}$/.test(telefono)) {
        return 'Ingrese un número de teléfono válido';
    }

    if (documento && documento.trim().length > 20) {
        return 'El documento no puede superar los 20 caracteres';
    }

    if (!direccion || !direccion.trim()) {
        return 'La dirección es obligatoria';
    }

    if (direccion.trim().length > 180) {
        return 'La dirección no puede superar los 180 caracteres';
    }

    return null;
};

// LISTAR DONANTES
const listar = async (req, res) => {
    try {
        const donantes = await Donante.listar();

        return res.json({
            total: donantes.length,
            donantes
        });

    } catch (error) {
        console.error('Error al listar donantes:', error);

        return res.status(500).json({
            mensaje: 'Error al obtener los donantes'
        });
    }
};

// OBTENER DONANTE POR ID
const obtener = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de donante inválido'
            });
        }

        const donante = await Donante.buscarPorId(id);

        if (!donante) {
            return res.status(404).json({
                mensaje: 'Donante no encontrado'
            });
        }

        return res.json({ donante });

    } catch (error) {
        console.error('Error al obtener donante:', error);

        return res.status(500).json({
            mensaje: 'Error al obtener el donante'
        });
    }
};

// REGISTRAR DONANTE
const registrar = async (req, res) => {
    try {
        const {
            usuario_id,
            tipo_donante,
            telefono,
            documento,
            direccion
        } = req.body;

        const usuarioId = Number(usuario_id);

        if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
            return res.status(400).json({
                mensaje: 'Ingrese un ID de usuario válido'
            });
        }

        const errorValidacion = validarDatos(
            tipo_donante,
            telefono,
            documento,
            direccion
        );

        if (errorValidacion) {
            return res.status(400).json({
                mensaje: errorValidacion
            });
        }

        const usuario = await Donante.buscarUsuario(usuarioId);

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'El usuario indicado no existe'
            });
        }

        if (usuario.rol !== 'donante') {
            return res.status(400).json({
                mensaje: 'El usuario seleccionado no tiene el rol de donante'
            });
        }

        const donanteExistente = await Donante.buscarPorUsuario(usuarioId);

        if (donanteExistente) {
            return res.status(409).json({
                mensaje: 'Este usuario ya tiene un registro de donante'
            });
        }

        const id = await Donante.registrar(
            usuarioId,
            tipo_donante,
            telefono.trim(),
            documento ? documento.trim() : null,
            direccion.trim()
        );

        return res.status(201).json({
            mensaje: 'Donante registrado correctamente',
            donante: {
                id,
                usuario_id: usuarioId,
                nombre: usuario.nombre,
                correo: usuario.correo,
                tipo_donante,
                telefono: telefono.trim(),
                documento: documento ? documento.trim() : null,
                direccion: direccion.trim()
            }
        });

    } catch (error) {
        console.error('Error al registrar donante:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                mensaje: 'El documento ya está registrado'
            });
        }

        return res.status(500).json({
            mensaje: 'Error al registrar el donante'
        });
    }
};

// ACTUALIZAR DONANTE
const actualizar = async (req, res) => {
    try {
        const id = Number(req.params.id);

        const {
            tipo_donante,
            telefono,
            documento,
            direccion
        } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de donante inválido'
            });
        }

        const errorValidacion = validarDatos(
            tipo_donante,
            telefono,
            documento,
            direccion
        );

        if (errorValidacion) {
            return res.status(400).json({
                mensaje: errorValidacion
            });
        }

        const donante = await Donante.buscarPorId(id);

        if (!donante) {
            return res.status(404).json({
                mensaje: 'Donante no encontrado'
            });
        }

        await Donante.actualizar(
            id,
            tipo_donante,
            telefono.trim(),
            documento ? documento.trim() : null,
            direccion.trim()
        );

        return res.json({
            mensaje: 'Donante actualizado correctamente'
        });

    } catch (error) {
        console.error('Error al actualizar donante:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                mensaje: 'El documento ya está registrado'
            });
        }

        return res.status(500).json({
            mensaje: 'Error al actualizar el donante'
        });
    }
};

// ELIMINAR DONANTE
const eliminar = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de donante inválido'
            });
        }

        const donante = await Donante.buscarPorId(id);

        if (!donante) {
            return res.status(404).json({
                mensaje: 'Donante no encontrado'
            });
        }

        await Donante.eliminar(id);

        return res.json({
            mensaje: 'Donante eliminado correctamente'
        });

    } catch (error) {
        console.error('Error al eliminar donante:', error);

        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                mensaje: 'No se puede eliminar el donante porque tiene registros relacionados'
            });
        }

        return res.status(500).json({
            mensaje: 'Error al eliminar el donante'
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
