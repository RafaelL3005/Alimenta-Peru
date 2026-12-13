
const pool = require('../config/database');

const listar = async () => {
    const [rows] = await pool.query(`
        SELECT
            s.id,
            s.organizacion_id,
            o.nombre_organizacion,
            s.alimento_id,
            a.nombre AS nombre_alimento,
            a.categoria,
            s.cantidad_solicitada,
            a.unidad,
            s.observacion,
            s.estado,
            s.fecha_solicitud
        FROM solicitudes s
        INNER JOIN organizaciones o
            ON s.organizacion_id = o.id
        INNER JOIN alimentos a
            ON s.alimento_id = a.id
        ORDER BY s.id DESC
    `);

    return rows;
};

const buscarPorId = async (id) => {
    const [rows] = await pool.query(`
        SELECT
            s.id,
            s.organizacion_id,
            o.nombre_organizacion,
            s.alimento_id,
            a.nombre AS nombre_alimento,
            a.categoria,
            s.cantidad_solicitada,
            a.unidad,
            s.observacion,
            s.estado,
            s.fecha_solicitud
        FROM solicitudes s
        INNER JOIN organizaciones o
            ON s.organizacion_id = o.id
        INNER JOIN alimentos a
            ON s.alimento_id = a.id
        WHERE s.id = ?
    `, [id]);

    return rows[0];
};

const registrar = async (
    organizacion_id,
    alimento_id,
    cantidad_solicitada,
    observacion
) => {
    const [resultado] = await pool.query(`
        INSERT INTO solicitudes (
            organizacion_id,
            alimento_id,
            cantidad_solicitada,
            observacion
        )
        VALUES (?, ?, ?, ?)
    `, [
        organizacion_id,
        alimento_id,
        cantidad_solicitada,
        observacion || null
    ]);

    return resultado.insertId;
};

const actualizar = async (
    id,
    cantidad_solicitada,
    observacion,
    estado
) => {
    const [resultado] = await pool.query(`
        UPDATE solicitudes
        SET cantidad_solicitada = ?,
            observacion = ?,
            estado = ?
        WHERE id = ?
    `, [
        cantidad_solicitada,
        observacion || null,
        estado,
        id
    ]);

    return resultado.affectedRows;
};

const eliminar = async (id) => {
    const [resultado] = await pool.query(
        'DELETE FROM solicitudes WHERE id = ?',
        [id]
    );

    return resultado.affectedRows;
};

module.exports = {
    listar,
    buscarPorId,
    registrar,
    actualizar,
    eliminar
};
