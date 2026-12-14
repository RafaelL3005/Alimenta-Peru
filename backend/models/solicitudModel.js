
const pool = require('../config/database');

// LISTAR TODAS LAS SOLICITUDES (ADMINISTRADOR)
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
            s.fecha_solicitud,
            COALESCE((
                SELECT SUM(e.cantidad_entregada)
                FROM entregas e
                WHERE e.solicitud_id = s.id
            ), 0) AS cantidad_entregada
        FROM solicitudes s
        INNER JOIN organizaciones o ON s.organizacion_id = o.id
        INNER JOIN alimentos a ON s.alimento_id = a.id
        ORDER BY s.id DESC
    `);

    return rows;
};

// LISTAR SOLICITUDES DE UNA ORGANIZACIÓN
const listarPorOrganizacion = async (organizacionId) => {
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
            s.fecha_solicitud,
            COALESCE((
                SELECT SUM(e.cantidad_entregada)
                FROM entregas e
                WHERE e.solicitud_id = s.id
            ), 0) AS cantidad_entregada
        FROM solicitudes s
        INNER JOIN organizaciones o ON s.organizacion_id = o.id
        INNER JOIN alimentos a ON s.alimento_id = a.id
        WHERE s.organizacion_id = ?
        ORDER BY s.id DESC
    `, [organizacionId]);

    return rows;
};

// BUSCAR SOLICITUD POR ID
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
            s.fecha_solicitud,
            COALESCE((
                SELECT SUM(e.cantidad_entregada)
                FROM entregas e
                WHERE e.solicitud_id = s.id
            ), 0) AS cantidad_entregada
        FROM solicitudes s
        INNER JOIN organizaciones o ON s.organizacion_id = o.id
        INNER JOIN alimentos a ON s.alimento_id = a.id
        WHERE s.id = ?
    `, [id]);

    return rows[0];
};

// BUSCAR SOLICITUD POR ID Y ORGANIZACIÓN
const buscarPorIdOrganizacion = async (id, organizacionId) => {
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
            s.fecha_solicitud,
            COALESCE((
                SELECT SUM(e.cantidad_entregada)
                FROM entregas e
                WHERE e.solicitud_id = s.id
            ), 0) AS cantidad_entregada
        FROM solicitudes s
        INNER JOIN organizaciones o ON s.organizacion_id = o.id
        INNER JOIN alimentos a ON s.alimento_id = a.id
        WHERE s.id = ?
          AND s.organizacion_id = ?
    `, [id, organizacionId]);

    return rows[0];
};

// CALCULAR CANTIDAD RESERVADA DE UN ALIMENTO
const obtenerCantidadReservada = async (
    alimentoId,
    excluirSolicitudId = null,
    conexion = pool
) => {
    const [rows] = await conexion.query(`
        SELECT
            COALESCE(
                SUM(
                    GREATEST(
                        s.cantidad_solicitada -
                        COALESCE((
                            SELECT SUM(e.cantidad_entregada)
                            FROM entregas e
                            WHERE e.solicitud_id = s.id
                        ), 0),
                        0
                    )
                ),
                0
            ) AS cantidad_reservada
        FROM solicitudes s
        WHERE s.alimento_id = ?
          AND s.estado = 'aprobada'
          AND (? IS NULL OR s.id <> ?)
    `, [
        alimentoId,
        excluirSolicitudId,
        excluirSolicitudId
    ]);

    return Number(rows[0].cantidad_reservada);
};

// REGISTRAR SOLICITUD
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

// ACTUALIZAR SOLICITUD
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

// ELIMINAR SOLICITUD
const eliminar = async (id) => {
    const [resultado] = await pool.query(
        'DELETE FROM solicitudes WHERE id = ?',
        [id]
    );

    return resultado.affectedRows;
};

module.exports = {
    listar,
    listarPorOrganizacion,
    buscarPorId,
    buscarPorIdOrganizacion,
    obtenerCantidadReservada,
    registrar,
    actualizar,
    eliminar
};
