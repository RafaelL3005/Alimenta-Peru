
const pool = require('../config/database');

// Listar todas las entregas (administrador)
const listar = async () => {
    const [rows] = await pool.query(`
        SELECT
            e.id,
            e.solicitud_id,
            o.nombre_organizacion,
            a.nombre AS nombre_alimento,
            e.cantidad_entregada,
            a.unidad,
            e.observacion,
            u.nombre AS registrado_por,
            e.fecha_entrega
        FROM entregas e
        INNER JOIN solicitudes s
            ON e.solicitud_id = s.id
        INNER JOIN organizaciones o
            ON s.organizacion_id = o.id
        INNER JOIN alimentos a
            ON s.alimento_id = a.id
        INNER JOIN usuarios u
            ON e.registrado_por = u.id
        ORDER BY e.id DESC
    `);

    return rows;
};

// Buscar entrega por ID
const buscarPorId = async (id) => {
    const [rows] = await pool.query(`
        SELECT
            e.id,
            e.solicitud_id,
            o.nombre_organizacion,
            a.nombre AS nombre_alimento,
            e.cantidad_entregada,
            a.unidad,
            e.observacion,
            u.nombre AS registrado_por,
            e.fecha_entrega
        FROM entregas e
        INNER JOIN solicitudes s
            ON e.solicitud_id = s.id
        INNER JOIN organizaciones o
            ON s.organizacion_id = o.id
        INNER JOIN alimentos a
            ON s.alimento_id = a.id
        INNER JOIN usuarios u
            ON e.registrado_por = u.id
        WHERE e.id = ?
    `, [id]);

    return rows[0];
};

// Listar entregas por solicitud
const listarPorSolicitud = async (solicitud_id) => {
    const [rows] = await pool.query(`
        SELECT *
        FROM entregas
        WHERE solicitud_id = ?
        ORDER BY id DESC
    `, [solicitud_id]);

    return rows;
};

// NUEVO: Historial de entregas de un donante
const listarPorDonante = async (usuario_id) => {
    const [rows] = await pool.query(`
        SELECT
            e.id AS entrega_id,
            e.solicitud_id,
            a.id AS alimento_id,
            a.nombre AS nombre_alimento,
            a.categoria,
            e.cantidad_entregada,
            a.unidad,
            o.nombre_organizacion,
            e.observacion,
            e.fecha_entrega
        FROM entregas e
        INNER JOIN solicitudes s
            ON e.solicitud_id = s.id
        INNER JOIN alimentos a
            ON s.alimento_id = a.id
        INNER JOIN donantes d
            ON a.donante_id = d.id
        INNER JOIN organizaciones o
            ON s.organizacion_id = o.id
        WHERE d.usuario_id = ?
        ORDER BY e.fecha_entrega DESC, e.id DESC
    `, [usuario_id]);

    return rows;
};

// Registrar entrega
const registrar = async (
    solicitud_id,
    cantidad_entregada,
    observacion,
    registrado_por
) => {
    const [resultado] = await pool.query(`
        INSERT INTO entregas (
            solicitud_id,
            cantidad_entregada,
            observacion,
            registrado_por
        )
        VALUES (?, ?, ?, ?)
    `, [
        solicitud_id,
        cantidad_entregada,
        observacion || null,
        registrado_por
    ]);

    return resultado.insertId;
};

// Eliminar entrega
const eliminar = async (id) => {
    const [resultado] = await pool.query(
        'DELETE FROM entregas WHERE id = ?',
        [id]
    );

    return resultado.affectedRows;
};

module.exports = {
    listar,
    buscarPorId,
    listarPorSolicitud,
    listarPorDonante,
    registrar,
    eliminar
};
