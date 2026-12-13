
const pool = require('../config/database');

// LISTAR ALIMENTOS
const listar = async () => {
    const [rows] = await pool.query(`
        SELECT
            a.id,
            a.donante_id,
            u.nombre AS nombre_donante,
            a.nombre,
            a.descripcion,
            a.categoria,
            a.cantidad,
            a.unidad,
            a.fecha_vencimiento,
            a.condicion_almacenamiento,
            a.estado,
            a.fecha_registro
        FROM alimentos a
        INNER JOIN donantes d ON a.donante_id = d.id
        INNER JOIN usuarios u ON d.usuario_id = u.id
        ORDER BY a.id DESC
    `);

    return rows;
};

// BUSCAR ALIMENTO POR ID
const buscarPorId = async (id) => {
    const [rows] = await pool.query(`
        SELECT
            a.id,
            a.donante_id,
            u.nombre AS nombre_donante,
            a.nombre,
            a.descripcion,
            a.categoria,
            a.cantidad,
            a.unidad,
            a.fecha_vencimiento,
            a.condicion_almacenamiento,
            a.estado,
            a.fecha_registro
        FROM alimentos a
        INNER JOIN donantes d ON a.donante_id = d.id
        INNER JOIN usuarios u ON d.usuario_id = u.id
        WHERE a.id = ?
    `, [id]);

    return rows[0];
};

// VERIFICAR DONANTE
const buscarDonante = async (donanteId) => {
    const [rows] = await pool.query(
        `SELECT id FROM donantes WHERE id = ?`,
        [donanteId]
    );

    return rows[0];
};

// REGISTRAR ALIMENTO
const registrar = async (
    donanteId,
    nombre,
    descripcion,
    categoria,
    cantidad,
    unidad,
    fechaVencimiento,
    condicionAlmacenamiento
) => {
    const [resultado] = await pool.query(
        `INSERT INTO alimentos (
            donante_id,
            nombre,
            descripcion,
            categoria,
            cantidad,
            unidad,
            fecha_vencimiento,
            condicion_almacenamiento
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            donanteId,
            nombre,
            descripcion || null,
            categoria,
            cantidad,
            unidad,
            fechaVencimiento || null,
            condicionAlmacenamiento || null
        ]
    );

    return resultado.insertId;
};

// ACTUALIZAR ALIMENTO
const actualizar = async (
    id,
    donanteId,
    nombre,
    descripcion,
    categoria,
    cantidad,
    unidad,
    fechaVencimiento,
    condicionAlmacenamiento,
    estado
) => {
    const [resultado] = await pool.query(
        `UPDATE alimentos
         SET donante_id = ?,
             nombre = ?,
             descripcion = ?,
             categoria = ?,
             cantidad = ?,
             unidad = ?,
             fecha_vencimiento = ?,
             condicion_almacenamiento = ?,
             estado = ?
         WHERE id = ?`,
        [
            donanteId,
            nombre,
            descripcion || null,
            categoria,
            cantidad,
            unidad,
            fechaVencimiento || null,
            condicionAlmacenamiento || null,
            estado,
            id
        ]
    );

    return resultado.affectedRows;
};

// ELIMINAR ALIMENTO
const eliminar = async (id) => {
    const [resultado] = await pool.query(
        'DELETE FROM alimentos WHERE id = ?',
        [id]
    );

    return resultado.affectedRows;
};

module.exports = {
    listar,
    buscarPorId,
    buscarDonante,
    registrar,
    actualizar,
    eliminar
};
