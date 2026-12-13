
const pool = require('../config/database');
const entregaModel = require('../models/entregaModel');
const solicitudModel = require('../models/solicitudModel');

// LISTAR ENTREGAS
const listar = async (req, res) => {
    try {
        const entregas = await entregaModel.listar();

        return res.json({
            total: entregas.length,
            entregas
        });
    } catch (error) {
        console.error('Error al listar entregas:', error);

        return res.status(500).json({
            mensaje: 'Error al listar las entregas'
        });
    }
};

// OBTENER ENTREGA POR ID
const obtener = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de entrega inválido'
            });
        }

        const entrega = await entregaModel.buscarPorId(id);

        if (!entrega) {
            return res.status(404).json({
                mensaje: 'Entrega no encontrada'
            });
        }

        return res.json({ entrega });
    } catch (error) {
        console.error('Error al obtener entrega:', error);

        return res.status(500).json({
            mensaje: 'Error al obtener la entrega'
        });
    }
};

// REGISTRAR ENTREGA
const registrar = async (req, res) => {
    let conexion;

    try {
        const {
            solicitud_id,
            cantidad_entregada,
            observacion
        } = req.body;

        const solicitudId = Number(solicitud_id);
        const cantidadNueva = Number(cantidad_entregada);

        if (
            !Number.isInteger(solicitudId) ||
            solicitudId <= 0 ||
            cantidad_entregada === undefined ||
            cantidad_entregada === null ||
            cantidad_entregada === '' ||
            !Number.isFinite(cantidadNueva) ||
            cantidadNueva <= 0
        ) {
            return res.status(400).json({
                mensaje: 'Verifica la solicitud y la cantidad entregada'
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

        const registradoPor = req.usuario.id;

        conexion = await pool.getConnection();
        await conexion.beginTransaction();

        // Bloquear solicitud
        const [solicitudes] = await conexion.query(`
            SELECT *
            FROM solicitudes
            WHERE id = ?
            FOR UPDATE
        `, [solicitudId]);

        if (solicitudes.length === 0) {
            await conexion.rollback();

            return res.status(404).json({
                mensaje: 'Solicitud no encontrada'
            });
        }

        const solicitud = solicitudes[0];

        if (solicitud.estado !== 'aprobada') {
            await conexion.rollback();

            return res.status(400).json({
                mensaje: 'Solo se pueden registrar entregas de solicitudes aprobadas'
            });
        }

        // Bloquear alimento
        const [alimentos] = await conexion.query(`
            SELECT *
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

        // Calcular entregas anteriores de esta solicitud
        const [entregasAnteriores] = await conexion.query(`
            SELECT COALESCE(SUM(cantidad_entregada), 0) AS total
            FROM entregas
            WHERE solicitud_id = ?
        `, [solicitudId]);

        const totalEntregado = Number(entregasAnteriores[0].total);
        const cantidadSolicitada = Number(solicitud.cantidad_solicitada);
        const stockFisico = Number(alimento.cantidad);

        const pendienteEntregar = cantidadSolicitada - totalEntregado;

        if (cantidadNueva > pendienteEntregar) {
            await conexion.rollback();

            return res.status(400).json({
                mensaje: 'La cantidad supera lo pendiente de entregar',
                cantidad_pendiente: pendienteEntregar
            });
        }

        // Comprobar reservas de otras solicitudes aprobadas
        const cantidadReservada =
            await solicitudModel.obtenerCantidadReservada(
                solicitud.alimento_id,
                solicitudId,
                conexion
            );

        // Stock que no está comprometido con otras organizaciones
        const stockDisponible =
            stockFisico - cantidadReservada;

        if (cantidadNueva > stockDisponible) {
            await conexion.rollback();

            return res.status(400).json({
                mensaje: 'No hay suficiente inventario libre para realizar esta entrega',
                stock_fisico: stockFisico,
                cantidad_reservada: cantidadReservada,
                stock_disponible: Math.max(0, stockDisponible)
            });
        }

        // Registrar entrega
        await conexion.query(`
            INSERT INTO entregas (
                solicitud_id,
                cantidad_entregada,
                observacion,
                registrado_por
            )
            VALUES (?, ?, ?, ?)
        `, [
            solicitudId,
            cantidadNueva,
            observacion ? observacion.trim() : null,
            registradoPor
        ]);

        // Actualizar inventario físico
        const nuevoStock = Math.max(0, stockFisico - cantidadNueva);

        const nuevoTotalEntregado = totalEntregado + cantidadNueva;

        const nuevoEstadoSolicitud =
            nuevoTotalEntregado >= cantidadSolicitada
                ? 'entregada'
                : 'aprobada';

        const nuevoEstadoAlimento =
            nuevoStock === 0 ? 'entregado' : 'disponible';

        await conexion.query(`
            UPDATE alimentos
            SET cantidad = ?,
                estado = ?
            WHERE id = ?
        `, [
            nuevoStock,
            nuevoEstadoAlimento,
            solicitud.alimento_id
        ]);

        // Actualizar solicitud
        await conexion.query(`
            UPDATE solicitudes
            SET estado = ?
            WHERE id = ?
        `, [
            nuevoEstadoSolicitud,
            solicitudId
        ]);

        await conexion.commit();

        return res.status(201).json({
            mensaje: 'Entrega registrada correctamente',
            cantidad_entregada: cantidadNueva,
            stock_restante: nuevoStock,
            cantidad_pendiente: Math.max(
                0,
                cantidadSolicitada - nuevoTotalEntregado
            ),
            estado_solicitud: nuevoEstadoSolicitud
        });

    } catch (error) {
        if (conexion) {
            await conexion.rollback();
        }

        console.error('Error al registrar entrega:', error);

        return res.status(500).json({
            mensaje: 'Error al registrar la entrega'
        });
    } finally {
        if (conexion) {
            conexion.release();
        }
    }
};

// ELIMINAR ENTREGA
const eliminar = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de entrega inválido'
            });
        }

        const entrega = await entregaModel.buscarPorId(id);

        if (!entrega) {
            return res.status(404).json({
                mensaje: 'Entrega no encontrada'
            });
        }

        return res.status(400).json({
            mensaje: 'No se permite eliminar una entrega registrada porque afectaría el inventario y el historial de distribución.'
        });
    } catch (error) {
        console.error('Error al procesar eliminación:', error);

        return res.status(500).json({
            mensaje: 'Error al procesar la solicitud'
        });
    }
};

module.exports = {
    listar,
    obtener,
    registrar,
    eliminar
};
