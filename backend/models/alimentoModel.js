
const pool = require('../config/database');

// LISTAR TODOS LOS ALIMENTOS (ADMINISTRADOR)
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

// LISTAR ALIMENTOS DISPONIBLES PARA ORGANIZACIONES
const listarDisponibles = async () => {
    const [rows] = await pool.query(`
        SELECT
            a.id,
            a.nombre,
            a.descripcion,
            a.categoria,
            a.cantidad,
            a.unidad,
            a.fecha_vencimiento,
            a.condicion_almacenamiento,
            a.estado,
            u.nombre AS nombre_donante
        FROM alimentos a
        INNER JOIN donantes d ON a.donante_id = d.id
        INNER JOIN usuarios u ON d.usuario_id = u.id
        WHERE a.estado = 'disponible'
          AND (a.fecha_vencimiento IS NULL
               OR a.fecha_vencimiento >= CURDATE())
          AND a.cantidad > 0
        ORDER BY a.fecha_vencimiento ASC, a.id DESC
    `);

    return rows;
};

// BUSCAR ALIMENTO POR ID (ADMINISTRADOR)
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

// BUSCAR ALIMENTO DISPONIBLE POR ID (ORGANIZACIÓN)
const buscarDisponiblePorId = async (id) => {
    const [rows] = await pool.query(`
        SELECT
            a.id,
            a.nombre,
            a.descripcion,
            a.categoria,
            a.cantidad,
            a.unidad,
            a.fecha_vencimiento,
            a.condicion_almacenamiento,
            a.estado,
            u.nombre AS nombre_donante
        FROM alimentos a
        INNER JOIN donantes d ON a.donante_id = d.id
        INNER JOIN usuarios u ON d.usuario_id = u.id
        WHERE a.id = ?
          AND a.estado = 'disponible'
          AND (a.fecha_vencimiento IS NULL
               OR a.fecha_vencimiento >= CURDATE())
          AND a.cantidad > 0
    `, [id]);

    return rows[0];
};

// BUSCAR DONANTE
const buscarDonante = async (donanteId) => {
    const [rows] = await pool.query(
        'SELECT id FROM donantes WHERE id = ?',
        [donanteId]
    );

    return rows[0];
};

// BUSCAR DONANTE POR USUARIO AUTENTICADO
const buscarDonantePorUsuario = async (usuarioId) => {
    const [rows] = await pool.query(`
        SELECT
            d.id,
            d.usuario_id,
            d.tipo_donante,
            d.telefono,
            d.documento,
            d.direccion,
            u.nombre,
            u.correo
        FROM donantes d
        INNER JOIN usuarios u ON d.usuario_id = u.id
        WHERE d.usuario_id = ?
    `, [usuarioId]);

    return rows[0];
};

// LISTAR SOLAMENTE LOS ALIMENTOS DEL DONANTE
const listarPorDonante = async (usuarioId) => {
    const [rows] = await pool.query(`
        SELECT
            a.id,
            a.donante_id,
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
        WHERE d.usuario_id = ?
        ORDER BY a.id DESC
    `, [usuarioId]);

    return rows;
};

// BUSCAR ALIMENTO PROPIO DEL DONANTE
const buscarPorIdDonante = async (id, usuarioId) => {
    const [rows] = await pool.query(`
        SELECT
            a.id,
            a.donante_id,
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
        WHERE a.id = ?
          AND d.usuario_id = ?
    `, [id, usuarioId]);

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

// ACTUALIZAR ALIMENTO (ADMINISTRADOR)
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

// ACTUALIZAR DATOS DESCRIPTIVOS DE UN ALIMENTO PROPIO
const actualizarPorDonante = async (
    id,
    usuarioId,
    nombre,
    descripcion,
    categoria,
    unidad,
    fechaVencimiento,
    condicionAlmacenamiento
) => {
    const [resultado] = await pool.query(
        `UPDATE alimentos a
         INNER JOIN donantes d ON a.donante_id = d.id
         SET a.nombre = ?,
             a.descripcion = ?,
             a.categoria = ?,
             a.unidad = ?,
             a.fecha_vencimiento = ?,
             a.condicion_almacenamiento = ?
         WHERE a.id = ?
           AND d.usuario_id = ?
           AND a.estado = 'disponible'`,
        [
            nombre,
            descripcion || null,
            categoria,
            unidad,
            fechaVencimiento || null,
            condicionAlmacenamiento || null,
            id,
            usuarioId
        ]
    );

    return resultado.affectedRows;
};

// ELIMINAR ALIMENTO (ADMINISTRADOR)
const eliminar = async (id) => {
    const [resultado] = await pool.query(
        'DELETE FROM alimentos WHERE id = ?',
        [id]
    );

    return resultado.affectedRows;
};

module.exports = {
    listar,
    listarDisponibles,
    buscarPorId,
    buscarDisponiblePorId,
    buscarDonante,
    buscarDonantePorUsuario,
    listarPorDonante,
    buscarPorIdDonante,
    registrar,
    actualizar,
    actualizarPorDonante,
    eliminar
};
