
const Organizacion = require('../models/organizacionModel');

// VALIDAR DATOS
const validarDatos = (
    nombreOrganizacion,
    tipoOrganizacion,
    telefono,
    documento,
    direccion
) => {
    const tiposPermitidos = [
        'comedor_comunitario',
        'albergue',
        'institucion_social',
        'otro'
    ];

    if (!nombreOrganizacion || !nombreOrganizacion.trim()) {
        return 'El nombre de la organización es obligatorio';
    }

    if (nombreOrganizacion.trim().length > 150) {
        return 'El nombre no puede superar los 150 caracteres';
    }

    if (!tiposPermitidos.includes(tipoOrganizacion)) {
        return 'El tipo de organización no es válido';
    }

    if (!telefono || !/^[0-9+\-\s()]{7,20}$/.test(telefono)) {
        return 'Ingrese un teléfono válido';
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

// LISTAR ORGANIZACIONES
const listar = async (req, res) => {
    try {
        const organizaciones = await Organizacion.listar();

        return res.json({
            total: organizaciones.length,
            organizaciones
        });

    } catch (error) {
        console.error('Error al listar organizaciones:', error);

        return res.status(500).json({
            mensaje: 'Error al obtener las organizaciones'
        });
    }
};

// OBTENER ORGANIZACIÓN POR ID
const obtener = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de organización inválido'
            });
        }

        const organizacion = await Organizacion.buscarPorId(id);

        if (!organizacion) {
            return res.status(404).json({
                mensaje: 'Organización no encontrada'
            });
        }

        return res.json({ organizacion });

    } catch (error) {
        console.error('Error al obtener organización:', error);

        return res.status(500).json({
            mensaje: 'Error al obtener la organización'
        });
    }
};

// REGISTRAR ORGANIZACIÓN
const registrar = async (req, res) => {
    try {
        const {
            usuario_id,
            nombre_organizacion,
            tipo_organizacion,
            telefono,
            documento,
            direccion,
            descripcion
        } = req.body;

        const usuarioId = Number(usuario_id);

        if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
            return res.status(400).json({
                mensaje: 'Ingrese un ID de usuario válido'
            });
        }

        const errorValidacion = validarDatos(
            nombre_organizacion,
            tipo_organizacion,
            telefono,
            documento,
            direccion
        );

        if (errorValidacion) {
            return res.status(400).json({
                mensaje: errorValidacion
            });
        }

        if (descripcion && descripcion.length > 1000) {
            return res.status(400).json({
                mensaje: 'La descripción no puede superar los 1000 caracteres'
            });
        }

        const usuario = await Organizacion.buscarUsuario(usuarioId);

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'El usuario indicado no existe'
            });
        }

        if (usuario.rol !== 'organizacion') {
            return res.status(400).json({
                mensaje: 'El usuario seleccionado no tiene el rol de organización'
            });
        }

        const existente = await Organizacion.buscarPorUsuario(usuarioId);

        if (existente) {
            return res.status(409).json({
                mensaje: 'Este usuario ya tiene una organización registrada'
            });
        }

        const id = await Organizacion.registrar(
            usuarioId,
            nombre_organizacion.trim(),
            tipo_organizacion,
            telefono.trim(),
            documento ? documento.trim() : null,
            direccion.trim(),
            descripcion ? descripcion.trim() : null
        );

        return res.status(201).json({
            mensaje: 'Organización registrada correctamente',
            organizacion: {
                id,
                usuario_id: usuarioId,
                nombre_usuario: usuario.nombre,
                correo: usuario.correo,
                nombre_organizacion: nombre_organizacion.trim(),
                tipo_organizacion,
                telefono: telefono.trim(),
                documento: documento ? documento.trim() : null,
                direccion: direccion.trim(),
                descripcion: descripcion ? descripcion.trim() : null
            }
        });

    } catch (error) {
        console.error('Error al registrar organización:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                mensaje: 'El documento ya está registrado'
            });
        }

        return res.status(500).json({
            mensaje: 'Error al registrar la organización'
        });
    }
};

// ACTUALIZAR ORGANIZACIÓN
const actualizar = async (req, res) => {
    try {
        const id = Number(req.params.id);

        const {
            nombre_organizacion,
            tipo_organizacion,
            telefono,
            documento,
            direccion,
            descripcion
        } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de organización inválido'
            });
        }

        const errorValidacion = validarDatos(
            nombre_organizacion,
            tipo_organizacion,
            telefono,
            documento,
            direccion
        );

        if (errorValidacion) {
            return res.status(400).json({
                mensaje: errorValidacion
            });
        }

        if (descripcion && descripcion.length > 1000) {
            return res.status(400).json({
                mensaje: 'La descripción no puede superar los 1000 caracteres'
            });
        }

        const organizacion = await Organizacion.buscarPorId(id);

        if (!organizacion) {
            return res.status(404).json({
                mensaje: 'Organización no encontrada'
            });
        }

        await Organizacion.actualizar(
            id,
            nombre_organizacion.trim(),
            tipo_organizacion,
            telefono.trim(),
            documento ? documento.trim() : null,
            direccion.trim(),
            descripcion ? descripcion.trim() : null
        );

        return res.json({
            mensaje: 'Organización actualizada correctamente'
        });

    } catch (error) {
        console.error('Error al actualizar organización:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                mensaje: 'El documento ya está registrado'
            });
        }

        return res.status(500).json({
            mensaje: 'Error al actualizar la organización'
        });
    }
};

// ELIMINAR ORGANIZACIÓN
const eliminar = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de organización inválido'
            });
        }

        const organizacion = await Organizacion.buscarPorId(id);

        if (!organizacion) {
            return res.status(404).json({
                mensaje: 'Organización no encontrada'
            });
        }

        await Organizacion.eliminar(id);

        return res.json({
            mensaje: 'Organización eliminada correctamente'
        });

    } catch (error) {
        console.error('Error al eliminar organización:', error);

        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                mensaje: 'No se puede eliminar la organización porque tiene registros relacionados'
            });
        }

        return res.status(500).json({
            mensaje: 'Error al eliminar la organización'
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
