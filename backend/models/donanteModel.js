
const pool = require('../config/database');

// LISTAR DONANTES
const listar = async () => {
    const [rows] = await pool.query(`
        SELECT
            d.id,
            d.usuario_id,
            u.nombre,
            u.correo,
            d.tipo_donante,
            d.telefono,
            d.documento,
            d.direccion,
            d.fecha_registro
        FROM donantes d
        INNER JOIN usuarios u ON d.usuario_id = u.id
        ORDER BY d.id DESC
    `);

    return rows;
};

// BUSCAR DONANTE POR ID
const buscarPorId = async (id) => {
    const [rows] = await pool.query(`
        SELECT
            d.id,
            d.usuario_id,
            u.nombre,
            u.correo,
            d.tipo_donante,
            d.telefono,
            d.documento,
            d.direccion,
            d.fecha_registro
        FROM donantes d
        INNER JOIN usuarios u ON d.usuario_id = u.id
        WHERE d.id = ?
    `, [id]);

    return rows[0];
};

// BUSCAR USUARIO POR ID
const buscarUsuario = async (usuarioId) => {
    const [rows] = await pool.query(
        `SELECT id, nombre, correo, rol
         FROM usuarios
         WHERE id = ?`,
        [usuarioId]
    );

    return rows[0];
};

// BUSCAR DONANTE POR USUARIO
const buscarPorUsuario = async (usuarioId) => {
    const [rows] = await pool.query(
        'SELECT id FROM donantes WHERE usuario_id = ?',
        [usuarioId]
    );

    return rows[0];
};

// REGISTRAR DONANTE
const registrar = async (
    usuarioId,
    tipoDonante,
    telefono,
    documento,
    direccion
) => {
    const [resultado] = await pool.query(
        `INSERT INTO donantes
        (usuario_id, tipo_donante, telefono, documento, direccion)
        VALUES (?, ?, ?, ?, ?)`,
        [
            usuarioId,
            tipoDonante,
            telefono,
            documento || null,
            direccion
        ]
    );

    return resultado.insertId;
};

// ACTUALIZAR DONANTE
const actualizar = async (
    id,
    tipoDonante,
    telefono,
    documento,
    direccion
) => {
    const [resultado] = await pool.query(
        `UPDATE donantes
         SET tipo_donante = ?,
             telefono = ?,
             documento = ?,
             direccion = ?
         WHERE id = ?`,
        [
            tipoDonante,
            telefono,
            documento || null,
            direccion,
            id
        ]
    );

    return resultado.affectedRows;
};

// ELIMINAR DONANTE
const eliminar = async (id) => {
    const [resultado] = await pool.query(
        'DELETE FROM donantes WHERE id = ?',
        [id]
    );

    return resultado.affectedRows;
};

module.exports = {
    listar,
    buscarPorId,
    buscarUsuario,
    buscarPorUsuario,
    registrar,
    actualizar,
    eliminar
};
