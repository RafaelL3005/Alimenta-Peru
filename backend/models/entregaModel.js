
const pool = require('../config/database');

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

const listarPorSolicitud = async (solicitud_id) => {
    const [rows] = await pool.query(`
        SELECT *
        FROM entregas
        WHERE solicitud_id = ?
        ORDER BY id DESC
    `, [solicitud_id]);

    return rows;
};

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
    registrar,
    eliminar
};
