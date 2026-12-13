
const pool = require('../config/database');

const obtenerResumen = async () => {
    const [alimentos] = await pool.query(`
        SELECT
            COUNT(*) AS total_alimentos,
            SUM(CASE
                WHEN estado = 'disponible' THEN 1
                ELSE 0
            END) AS alimentos_disponibles,
            SUM(CASE
                WHEN estado = 'reservado' THEN 1
                ELSE 0
            END) AS alimentos_reservados,
            SUM(CASE
                WHEN estado = 'entregado' THEN 1
                ELSE 0
            END) AS alimentos_entregados
        FROM alimentos
    `);

    const [solicitudes] = await pool.query(`
        SELECT
            COUNT(*) AS total_solicitudes,
            SUM(CASE
                WHEN estado = 'pendiente' THEN 1
                ELSE 0
            END) AS pendientes,
            SUM(CASE
                WHEN estado = 'aprobada' THEN 1
                ELSE 0
            END) AS aprobadas,
            SUM(CASE
                WHEN estado = 'rechazada' THEN 1
                ELSE 0
            END) AS rechazadas,
            SUM(CASE
                WHEN estado = 'entregada' THEN 1
                ELSE 0
            END) AS entregadas,
            SUM(CASE
                WHEN estado = 'cancelada' THEN 1
                ELSE 0
            END) AS canceladas
        FROM solicitudes
    `);

    const [donantes] = await pool.query(`
        SELECT COUNT(*) AS total_donantes
        FROM donantes
    `);

    const [organizaciones] = await pool.query(`
        SELECT COUNT(*) AS total_organizaciones
        FROM organizaciones
    `);

    const [entregas] = await pool.query(`
        SELECT
            COUNT(*) AS total_entregas,
            COALESCE(SUM(cantidad_entregada), 0)
                AS cantidad_distribuida
        FROM entregas
    `);

    const [distribucion] = await pool.query(`
        SELECT
            a.unidad,
            SUM(e.cantidad_entregada) AS cantidad_distribuida
        FROM entregas e
        INNER JOIN solicitudes s
            ON e.solicitud_id = s.id
        INNER JOIN alimentos a
            ON s.alimento_id = a.id
        GROUP BY a.unidad
    `);

    const [beneficiadas] = await pool.query(`
        SELECT COUNT(DISTINCT s.organizacion_id)
            AS organizaciones_beneficiadas
        FROM entregas e
        INNER JOIN solicitudes s
            ON e.solicitud_id = s.id
    `);

    return {
        alimentos: alimentos[0],
        solicitudes: solicitudes[0],
        donantes: donantes[0],
        organizaciones: organizaciones[0],
        entregas: entregas[0],
        distribucion,
        organizaciones_beneficiadas: beneficiadas[0]
    };
};

module.exports = {
    obtenerResumen
};
