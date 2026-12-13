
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
         FROM usuarios WHERE id = ?`,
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

module.exports = {
    buscarPorCorreo,
    buscarPorId,
    registrar,
    listar
};
