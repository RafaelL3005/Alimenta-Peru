
const pool = require('../config/database');
const entregaModel = require('../models/entregaModel');

const listar = async (req, res) => {
    try {
        const entregas = await entregaModel.listar();
        res.json(entregas);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al listar las entregas'
        });
    }
};

const obtener = async (req, res) => {
    try {
        const entrega = await entregaModel.buscarPorId(req.params.id);

        if (!entrega) {
            return res.status(404).json({
                mensaje: 'Entrega no encontrada'
            });
        }

        res.json(entrega);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al obtener la entrega'
        });
    }
};

const registrar = async (req, res) => {
    const conexion = await pool.getConnection();

    try {
        const {
            solicitud_id,
            cantidad_entregada,
            observacion
        } = req.body;

        if (
            !solicitud_id ||
            cantidad_entregada === undefined ||
            cantidad_entregada === null ||
            !Number.isFinite(Number(cantidad_entregada)) ||
            Number(cantidad_entregada) <= 0
        ) {
            return res.status(400).json({
                mensaje: 'Completa los campos y verifica la cantidad entregada'
            });
        }

        const registrado_por = req.usuario.id;

        await conexion.beginTransaction();

        const [solicitudes] = await conexion.query(`
            SELECT *
            FROM solicitudes
            WHERE id = ?
            FOR UPDATE
        `, [solicitud_id]);

        if (solicitudes.length === 0) {
            await conexion.rollback();
            return res.status(404).json({
                mensaje: 'Solicitud no encontrada'
            });
        }

        const solicitud = solicitudes[0];

        if (!['aprobada', 'pendiente'].includes(solicitud.estado)) {
            await conexion.rollback();
            return res.status(400).json({
                mensaje: 'La solicitud no permite registrar entregas'
            });
        }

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

        const [entregasAnteriores] = await conexion.query(`
            SELECT COALESCE(SUM(cantidad_entregada), 0) AS total
            FROM entregas
            WHERE solicitud_id = ?
        `, [solicitud_id]);

        const totalEntregado = Number(entregasAnteriores[0].total);
        const cantidadSolicitada = Number(solicitud.cantidad_solicitada);
        const cantidadDisponible = Number(alimento.cantidad);
        const cantidadNueva = Number(cantidad_entregada);

        if (totalEntregado + cantidadNueva > cantidadSolicitada) {
            await conexion.rollback();
            return res.status(400).json({
                mensaje: 'La cantidad supera lo solicitado'
            });
        }

        if (
            alimento.estado !== 'disponible' ||
            cantidadNueva > cantidadDisponible
        ) {
            await conexion.rollback();
            return res.status(400).json({
                mensaje: 'No hay suficiente alimento disponible'
            });
        }

        await conexion.query(`
            INSERT INTO entregas (
                solicitud_id,
                cantidad_entregada,
                observacion,
                registrado_por
            )
            VALUES (?, ?, ?, ?)
        `, [
            solicitud_id,
            cantidadNueva,
            observacion || null,
            registrado_por
        ]);

        const nuevoStock = cantidadDisponible - cantidadNueva;

        await conexion.query(`
            UPDATE alimentos
            SET cantidad = ?,
                estado = ?
            WHERE id = ?
        `, [
            nuevoStock,
            nuevoStock === 0 ? 'entregado' : 'disponible',
            solicitud.alimento_id
        ]);

        const nuevoTotal = totalEntregado + cantidadNueva;

        const nuevoEstado = nuevoTotal >= cantidadSolicitada
            ? 'entregada'
            : 'aprobada';

        await conexion.query(`
            UPDATE solicitudes
            SET estado = ?
            WHERE id = ?
        `, [nuevoEstado, solicitud_id]);

        await conexion.commit();

        res.status(201).json({
            mensaje: 'Entrega registrada correctamente',
            cantidad_entregada: cantidadNueva,
            stock_restante: nuevoStock,
            estado_solicitud: nuevoEstado
        });

    } catch (error) {
        await conexion.rollback();
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al registrar la entrega'
        });
    } finally {
        conexion.release();
    }
};

const eliminar = async (req, res) => {
    try {
        const entrega = await entregaModel.buscarPorId(req.params.id);

        if (!entrega) {
            return res.status(404).json({
                mensaje: 'Entrega no encontrada'
            });
        }

        return res.status(400).json({
            mensaje: 'No se permite eliminar una entrega registrada porque afectaría el inventario y el historial de distribución.'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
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
