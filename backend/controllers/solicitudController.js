
const pool = require('../config/database');

const solicitudModel = require('../models/solicitudModel');
const organizacionModel = require('../models/organizacionModel');

// ESTADOS PERMITIDOS
const estadosPermitidos = [
    'pendiente',
    'aprobada',
    'rechazada',
    'entregada',
    'cancelada'
];

// LISTAR SOLICITUDES
const listar = async (req, res) => {
    try {
        let solicitudes;

        if (req.usuario.rol === 'administrador') {
            solicitudes = await solicitudModel.listar();
        } else if (req.usuario.rol === 'organizacion') {
            const organizacion = await organizacionModel.buscarPorUsuario(
                req.usuario.id
            );

            if (!organizacion) {
                return res.status(404).json({
                    mensaje: 'No se encontró el perfil de la organización'
                });
            }

            solicitudes = await solicitudModel.listarPorOrganizacion(
                organizacion.id
            );
        } else {
            return res.status(403).json({
                mensaje: 'No tienes permisos para consultar solicitudes'
            });
        }

        return res.json({
            total: solicitudes.length,
            solicitudes
        });

    } catch (error) {
        console.error('Error al listar solicitudes:', error);

        return res.status(500).json({
            mensaje: 'Error al listar las solicitudes'
        });
    }
};

// OBTENER SOLICITUD POR ID
const obtener = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de solicitud inválido'
            });
        }

        let solicitud;

        if (req.usuario.rol === 'administrador') {
            solicitud = await solicitudModel.buscarPorId(id);
        } else if (req.usuario.rol === 'organizacion') {
            const organizacion = await organizacionModel.buscarPorUsuario(
                req.usuario.id
            );

            if (!organizacion) {
                return res.status(404).json({
                    mensaje: 'No se encontró el perfil de la organización'
                });
            }

            solicitud = await solicitudModel.buscarPorIdOrganizacion(
                id,
                organizacion.id
            );
        } else {
            return res.status(403).json({
                mensaje: 'No tienes permisos para consultar esta solicitud'
            });
        }

        if (!solicitud) {
            return res.status(404).json({
                mensaje: 'Solicitud no encontrada'
            });
        }

        return res.json({ solicitud });

    } catch (error) {
        console.error('Error al obtener solicitud:', error);

        return res.status(500).json({
            mensaje: 'Error al obtener la solicitud'
        });
    }
};

// REGISTRAR SOLICITUD
const registrar = async (req, res) => {
    let conexion;

    try {
        const {
            organizacion_id,
            alimento_id,
            cantidad_solicitada,
            observacion
        } = req.body;

        let organizacionId;

        // La organización se identifica mediante el usuario autenticado.
        // No se utiliza el ID enviado por el frontend.
        if (req.usuario.rol === 'organizacion') {
            const organizacion = await organizacionModel.buscarPorUsuario(
                req.usuario.id
            );

            if (!organizacion) {
                return res.status(404).json({
                    mensaje: 'No se encontró el perfil de la organización'
                });
            }

            organizacionId = organizacion.id;

        } else if (req.usuario.rol === 'administrador') {
            organizacionId = Number(organizacion_id);

            if (!Number.isInteger(organizacionId) || organizacionId <= 0) {
                return res.status(400).json({
                    mensaje: 'Selecciona una organización válida'
                });
            }

        } else {
            return res.status(403).json({
                mensaje: 'No tienes permisos para registrar solicitudes'
            });
        }

        const alimentoId = Number(alimento_id);
        const cantidad = Number(cantidad_solicitada);

        if (
            !Number.isInteger(alimentoId) ||
            alimentoId <= 0 ||
            cantidad_solicitada === undefined ||
            cantidad_solicitada === null ||
            cantidad_solicitada === '' ||
            !Number.isFinite(cantidad) ||
            cantidad <= 0
        ) {
            return res.status(400).json({
                mensaje: 'Verifica el alimento y la cantidad solicitada'
            });
        }

        if (
            observacion !== undefined &&
            observacion !== null &&
            (typeof observacion !== 'string' || observacion.length > 1000)
        ) {
            return res.status(400).json({
                mensaje: 'La observación debe ser un texto de máximo 1000 caracteres'
            });
        }

        const organizacion = await organizacionModel.buscarPorId(
            organizacionId
        );

        if (!organizacion) {
            return res.status(404).json({
                mensaje: 'Organización no encontrada'
            });
        }

        conexion = await pool.getConnection();
        await conexion.beginTransaction();

        // Bloquear alimento para evitar comprobaciones simultáneas
        const [alimentos] = await conexion.query(`
            SELECT id, cantidad, estado
            FROM alimentos
            WHERE id = ?
            FOR UPDATE
        `, [alimentoId]);

        if (alimentos.length === 0) {
            await conexion.rollback();

            return res.status(404).json({
                mensaje: 'Alimento no encontrado'
            });
        }

        const alimento = alimentos[0];

        if (alimento.estado !== 'disponible') {
            await conexion.rollback();

            return res.status(400).json({
                mensaje: 'El alimento no está disponible'
            });
        }

        const cantidadReservada =
            await solicitudModel.obtenerCantidadReservada(
                alimentoId,
                null,
                conexion
            );

        const cantidadDisponible =
            Number(alimento.cantidad) - cantidadReservada;

        if (cantidad > cantidadDisponible) {
            await conexion.rollback();

            return res.status(400).json({
                mensaje: 'La cantidad solicitada supera el inventario disponible para nuevas solicitudes',
                cantidad_disponible: cantidadDisponible
            });
        }

        const [resultado] = await conexion.query(`
            INSERT INTO solicitudes (
                organizacion_id,
                alimento_id,
                cantidad_solicitada,
                observacion,
                estado
            )
            VALUES (?, ?, ?, ?, 'pendiente')
        `, [
            organizacionId,
            alimentoId,
            cantidad,
            observacion ? observacion.trim() : null
        ]);

        await conexion.commit();

        return res.status(201).json({
            mensaje: 'Solicitud registrada correctamente',
            id: resultado.insertId,
            estado: 'pendiente'
        });

    } catch (error) {
        if (conexion) {
            await conexion.rollback();
        }

        console.error('Error al registrar solicitud:', error);

        return res.status(500).json({
            mensaje: 'Error al registrar la solicitud'
        });

    } finally {
        if (conexion) {
            conexion.release();
        }
    }
};

// ACTUALIZAR SOLICITUD
const actualizar = async (req, res) => {
    let conexion;

    try {
        // Solo el administrador puede actualizar solicitudes.
        if (req.usuario.rol !== 'administrador') {
            return res.status(403).json({
                mensaje: 'Solo el administrador puede actualizar solicitudes'
            });
        }

        const id = Number(req.params.id);

        const {
            cantidad_solicitada,
            observacion,
            estado
        } = req.body;

        const cantidad = Number(cantidad_solicitada);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de solicitud inválido'
            });
        }

        if (
            cantidad_solicitada === undefined ||
            cantidad_solicitada === null ||
            cantidad_solicitada === '' ||
            !Number.isFinite(cantidad) ||
            cantidad <= 0 ||
            !estadosPermitidos.includes(estado)
        ) {
            return res.status(400).json({
                mensaje: 'Verifica la cantidad y el estado de la solicitud'
            });
        }

        if (
            observacion !== undefined &&
            observacion !== null &&
            (typeof observacion !== 'string' || observacion.length > 1000)
        ) {
            return res.status(400).json({
                mensaje: 'La observación debe ser un texto de máximo 1000 caracteres'
            });
        }

        // La entrega completa solo se registra desde el módulo de entregas.
        if (estado === 'entregada') {
            return res.status(400).json({
                mensaje: 'El estado entregada se asigna automáticamente al completar las entregas'
            });
        }

        conexion = await pool.getConnection();
        await conexion.beginTransaction();

        // Bloquear solicitud
        const [solicitudes] = await conexion.query(`
            SELECT *
            FROM solicitudes
            WHERE id = ?
            FOR UPDATE
        `, [id]);

        if (solicitudes.length === 0) {
            await conexion.rollback();

            return res.status(404).json({
                mensaje: 'Solicitud no encontrada'
            });
        }

        const solicitud = solicitudes[0];

        if (solicitud.estado === 'entregada') {
            await conexion.rollback();

            return res.status(400).json({
                mensaje: 'No se puede modificar una solicitud completamente entregada'
            });
        }

        // Bloquear alimento
        const [alimentos] = await conexion.query(`
            SELECT id, cantidad, estado
            FROM alimentos
            WHERE id = ?
            FOR UPDATE
        `, [solicitud.alimento_id]);

        if (alimentos.length === 0) {
            await conexion.rollback();

            return res.status(404).json({
                mensaje: 'Alimento no encontrado'
            });
        }

        const alimento = alimentos[0];

        // Consultar entregas realizadas
        const [entregas] = await conexion.query(`
            SELECT COALESCE(SUM(cantidad_entregada), 0) AS total
            FROM entregas
            WHERE solicitud_id = ?
        `, [id]);

        const totalEntregado = Number(entregas[0].total);

        if (cantidad < totalEntregado) {
            await conexion.rollback();

            return res.status(400).json({
                mensaje: 'La cantidad solicitada no puede ser menor que lo que ya se entregó',
                cantidad_entregada: totalEntregado
            });
        }

        // Una solicitud con entregas parciales no puede rechazarse.
        if (totalEntregado > 0 && estado === 'rechazada') {
            await conexion.rollback();

            return res.status(400).json({
                mensaje: 'No se puede rechazar una solicitud que ya tiene entregas registradas. Puede cancelar la cantidad pendiente.'
            });
        }

        // Si se aprueba, comprobar el inventario libre.
        if (estado === 'aprobada') {
            if (alimento.estado !== 'disponible') {
                await conexion.rollback();

                return res.status(400).json({
                    mensaje: 'El alimento no está disponible'
                });
            }

            // Excluir la propia solicitud para no contar dos veces su reserva.
            const cantidadReservada =
                await solicitudModel.obtenerCantidadReservada(
                    solicitud.alimento_id,
                    id,
                    conexion
                );

            const cantidadLibre =
                Number(alimento.cantidad) - cantidadReservada;

            const cantidadPorReservar = cantidad - totalEntregado;

            if (cantidadPorReservar > cantidadLibre) {
                await conexion.rollback();

                return res.status(400).json({
                    mensaje: 'No hay inventario suficiente para aprobar esta solicitud',
                    cantidad_disponible: Math.max(0, cantidadLibre),
                    cantidad_por_reservar: cantidadPorReservar
                });
            }
        }

        // Guardar actualización
        await conexion.query(`
            UPDATE solicitudes
            SET cantidad_solicitada = ?,
                observacion = ?,
                estado = ?
            WHERE id = ?
        `, [
            cantidad,
            observacion ? observacion.trim() : null,
            estado,
            id
        ]);

        await conexion.commit();

        return res.json({
            mensaje: 'Solicitud actualizada correctamente',
            estado,
            cantidad_solicitada: cantidad,
            cantidad_entregada: totalEntregado
        });

    } catch (error) {
        if (conexion) {
            await conexion.rollback();
        }

        console.error('Error al actualizar solicitud:', error);

        return res.status(500).json({
            mensaje: 'Error al actualizar la solicitud'
        });

    } finally {
        if (conexion) {
            conexion.release();
        }
    }
};

// ELIMINAR SOLICITUD
const eliminar = async (req, res) => {
    let conexion;

    try {
        // Solo el administrador puede eliminar solicitudes.
        if (req.usuario.rol !== 'administrador') {
            return res.status(403).json({
                mensaje: 'Solo el administrador puede eliminar solicitudes'
            });
        }

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de solicitud inválido'
            });
        }

        conexion = await pool.getConnection();
        await conexion.beginTransaction();

        const [solicitudes] = await conexion.query(`
            SELECT *
            FROM solicitudes
            WHERE id = ?
            FOR UPDATE
        `, [id]);

        if (solicitudes.length === 0) {
            await conexion.rollback();

            return res.status(404).json({
                mensaje: 'Solicitud no encontrada'
            });
        }

        const [entregas] = await conexion.query(`
            SELECT COUNT(*) AS total
            FROM entregas
            WHERE solicitud_id = ?
        `, [id]);

        if (Number(entregas[0].total) > 0) {
            await conexion.rollback();

            return res.status(409).json({
                mensaje: 'No se puede eliminar una solicitud que tiene entregas registradas. Puede cancelarse para liberar su reserva pendiente.'
            });
        }

        await conexion.query(
            'DELETE FROM solicitudes WHERE id = ?',
            [id]
        );

        await conexion.commit();

        return res.json({
            mensaje: 'Solicitud eliminada correctamente'
        });

    } catch (error) {
        if (conexion) {
            await conexion.rollback();
        }

        console.error('Error al eliminar solicitud:', error);

        return res.status(500).json({
            mensaje: 'Error al eliminar la solicitud'
        });

    } finally {
        if (conexion) {
            conexion.release();
        }
    }
};

module.exports = {
    listar,
    obtener,
    registrar,
    actualizar,
    eliminar
};
