
const pool = require('../config/database');

// LISTAR ORGANIZACIONES
const listar = async () => {
    const [rows] = await pool.query(`
        SELECT
            o.id,
            o.usuario_id,
            u.nombre,
            u.correo,
            o.nombre_organizacion,
            o.tipo_organizacion,
            o.telefono,
            o.documento,
            o.direccion,
            o.descripcion,
            o.fecha_registro
        FROM organizaciones o
        INNER JOIN usuarios u ON o.usuario_id = u.id
        ORDER BY o.id DESC
    `);

    return rows;
};

// BUSCAR ORGANIZACIÓN POR ID
const buscarPorId = async (id) => {
    const [rows] = await pool.query(`
        SELECT
            o.id,
            o.usuario_id,
            u.nombre,
            u.correo,
            o.nombre_organizacion,
            o.tipo_organizacion,
            o.telefono,
            o.documento,
            o.direccion,
            o.descripcion,
            o.fecha_registro
        FROM organizaciones o
        INNER JOIN usuarios u ON o.usuario_id = u.id
        WHERE o.id = ?
    `, [id]);

    return rows[0];
};

// BUSCAR USUARIO
const buscarUsuario = async (usuarioId) => {
    const [rows] = await pool.query(
        `SELECT id, nombre, correo, rol
         FROM usuarios
         WHERE id = ?`,
        [usuarioId]
    );

    return rows[0];
};

// VERIFICAR SI EL USUARIO YA TIENE ORGANIZACIÓN
const buscarPorUsuario = async (usuarioId) => {
    const [rows] = await pool.query(
        'SELECT id FROM organizaciones WHERE usuario_id = ?',
        [usuarioId]
    );

    return rows[0];
};

// REGISTRAR ORGANIZACIÓN
const registrar = async (
    usuarioId,
    nombreOrganizacion,
    tipoOrganizacion,
    telefono,
    documento,
    direccion,
    descripcion
) => {
    const [resultado] = await pool.query(
        `INSERT INTO organizaciones (
            usuario_id,
            nombre_organizacion,
            tipo_organizacion,
            telefono,
            documento,
            direccion,
            descripcion
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            usuarioId,
            nombreOrganizacion,
            tipoOrganizacion,
            telefono,
            documento || null,
            direccion,
            descripcion || null
        ]
    );

    return resultado.insertId;
};

// ACTUALIZAR ORGANIZACIÓN
const actualizar = async (
    id,
    nombreOrganizacion,
    tipoOrganizacion,
    telefono,
    documento,
    direccion,
    descripcion
) => {
    const [resultado] = await pool.query(
        `UPDATE organizaciones
         SET nombre_organizacion = ?,
             tipo_organizacion = ?,
             telefono = ?,
             documento = ?,
             direccion = ?,
             descripcion = ?
         WHERE id = ?`,
        [
            nombreOrganizacion,
            tipoOrganizacion,
            telefono,
            documento || null,
            direccion,
            descripcion || null,
            id
        ]
    );

    return resultado.affectedRows;
};

// ELIMINAR ORGANIZACIÓN
const eliminar = async (id) => {
    const [resultado] = await pool.query(
        'DELETE FROM organizaciones WHERE id = ?',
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
