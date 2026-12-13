
const pool = require('../config/database');

// Buscar usuario por correo
const buscarPorCorreo = async (correo) => {
    const [rows] = await pool.query(
        'SELECT * FROM usuarios WHERE correo = ?',
        [correo]
    );

    return rows[0];
};

// Buscar usuario por ID
const buscarPorId = async (id) => {
    const [rows] = await pool.query(
        `SELECT id, nombre, correo, rol, estado, fecha_registro
         FROM usuarios
         WHERE id = ?`,
        [id]
    );

    return rows[0];
};

// Registrar usuario
const registrar = async (nombre, correo, password, rol) => {
    const [resultado] = await pool.query(
        `INSERT INTO usuarios (nombre, correo, password, rol)
         VALUES (?, ?, ?, ?)`,
        [nombre, correo, password, rol]
    );

    return resultado.insertId;
};

// Listar usuarios
const listar = async () => {
    const [rows] = await pool.query(
        `SELECT id, nombre, correo, rol, estado, fecha_registro
         FROM usuarios
         ORDER BY id DESC`
    );

    return rows;
};

// Actualizar usuario
const actualizar = async (id, nombre, correo, rol, estado, password) => {
    let sql = `
        UPDATE usuarios
        SET nombre = ?, correo = ?, rol = ?, estado = ?
    `;

    const valores = [nombre, correo, rol, estado];

    if (password) {
        sql += ', password = ?';
        valores.push(password);
    }

    sql += ' WHERE id = ?';
    valores.push(id);

    const [resultado] = await pool.query(sql, valores);

    return resultado.affectedRows;
};

// Eliminar usuario
const eliminar = async (id) => {
    const [resultado] = await pool.query(
        'DELETE FROM usuarios WHERE id = ?',
        [id]
    );

    return resultado.affectedRows;
};

module.exports = {
    buscarPorCorreo,
    buscarPorId,
    registrar,
    listar,
    actualizar,
    eliminar
};
