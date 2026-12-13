
import { useEffect, useState } from 'react';
import {
    listarUsuarios,
    registrarUsuario,
    actualizarUsuario,
    eliminarUsuario
} from '../../services/usuarioService';

import './Usuarios.css';

function Usuarios() {
    const [usuarios, setUsuarios] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');

    const [modalAbierto, setModalAbierto] = useState(false);
    const [usuarioEditar, setUsuarioEditar] = useState(null);

    const [formulario, setFormulario] = useState({
        nombre: '',
        correo: '',
        password: '',
        rol: 'donante',
        estado: 'activo'
    });

    const cargarUsuarios = async () => {
        try {
            setCargando(true);
            setError('');

            const respuesta = await listarUsuarios();
            setUsuarios(respuesta.usuarios || []);
        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'No se pudieron cargar los usuarios.'
            );
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarUsuarios();
    }, []);

    const abrirRegistro = () => {
        setUsuarioEditar(null);

        setFormulario({
            nombre: '',
            correo: '',
            password: '',
            rol: 'donante',
            estado: 'activo'
        });

        setMensaje('');
        setModalAbierto(true);
    };

    const abrirEdicion = (usuario) => {
        setUsuarioEditar(usuario);

        setFormulario({
            nombre: usuario.nombre || '',
            correo: usuario.correo || '',
            password: '',
            rol: usuario.rol || 'donante',
            estado: usuario.estado || 'activo'
        });

        setMensaje('');
        setModalAbierto(true);
    };

    const cambiarCampo = (e) => {
        const { name, value } = e.target;

        setFormulario((anterior) => ({
            ...anterior,
            [name]: value
        }));
    };

    const guardarUsuario = async (e) => {
        e.preventDefault();
        setError('');
        setMensaje('');

        try {
            if (usuarioEditar) {
                const datos = {
                    nombre: formulario.nombre,
                    correo: formulario.correo,
                    rol: formulario.rol,
                    estado: formulario.estado
                };

                if (formulario.password.trim()) {
                    datos.password = formulario.password;
                }

                const respuesta = await actualizarUsuario(
                    usuarioEditar.id,
                    datos
                );

                setMensaje(
                    respuesta.mensaje || 'Usuario actualizado correctamente.'
                );
            } else {
                const respuesta = await registrarUsuario(formulario);

                setMensaje(
                    respuesta.mensaje || 'Usuario registrado correctamente.'
                );
            }

            setModalAbierto(false);
            await cargarUsuarios();

        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'No se pudo guardar el usuario.'
            );
        }
    };

    const confirmarEliminacion = async (usuario) => {
        const confirmar = window.confirm(
            `¿Estás seguro de eliminar al usuario ${usuario.nombre}?`
        );

        if (!confirmar) return;

        try {
            setError('');
            setMensaje('');

            const respuesta = await eliminarUsuario(usuario.id);

            setMensaje(
                respuesta.mensaje || 'Usuario eliminado correctamente.'
            );

            await cargarUsuarios();

        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'No se pudo eliminar el usuario.'
            );
        }
    };

    const usuariosFiltrados = usuarios.filter((usuario) => {
        const texto = busqueda.toLowerCase();

        return (
            usuario.nombre?.toLowerCase().includes(texto) ||
            usuario.correo?.toLowerCase().includes(texto) ||
            usuario.rol?.toLowerCase().includes(texto)
        );
    });

    return (
        <div className="usuarios-page">

            <div className="usuarios-heading">
                <div>
                    <h1>Gestión de usuarios</h1>
                    <p>Administra las cuentas registradas en Alimenta Perú.</p>
                </div>

                <button
                    className="btn-nuevo-usuario"
                    onClick={abrirRegistro}
                >
                    + Nuevo usuario
                </button>
            </div>

            {mensaje && (
                <div className="usuarios-mensaje">
                    {mensaje}
                </div>
            )}

            {error && (
                <div className="usuarios-error">
                    {error}
                </div>
            )}

            <div className="usuarios-toolbar">
                <input
                    type="text"
                    placeholder="Buscar por nombre, correo o rol..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />

                <span>
                    Total de usuarios: {usuarios.length}
                </span>
            </div>

            <div className="usuarios-table-container">
                {cargando ? (
                    <p className="usuarios-loading">
                        Cargando usuarios...
                    </p>
                ) : (
                    <table className="usuarios-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nombre</th>
                                <th>Correo</th>
                                <th>Rol</th>
                                <th>Estado</th>
                                <th>Fecha de registro</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody>
                            {usuariosFiltrados.length > 0 ? (
                                usuariosFiltrados.map((usuario) => (
                                    <tr key={usuario.id}>
                                        <td>{usuario.id}</td>
                                        <td>{usuario.nombre}</td>
                                        <td>{usuario.correo}</td>

                                        <td>
                                            <span className={`rol-badge rol-${usuario.rol}`}>
                                                {usuario.rol}
                                            </span>
                                        </td>

                                        <td>
                                            <span className={`estado-badge estado-${usuario.estado}`}>
                                                {usuario.estado}
                                            </span>
                                        </td>

                                        <td>
                                            {usuario.fecha_registro
                                                ? new Date(usuario.fecha_registro).toLocaleDateString('es-PE')
                                                : '—'}
                                        </td>

                                        <td className="usuarios-acciones">
                                            <button
                                                className="btn-editar"
                                                onClick={() => abrirEdicion(usuario)}
                                            >
                                                Editar
                                            </button>

                                            <button
                                                className="btn-eliminar"
                                                onClick={() => confirmarEliminacion(usuario)}
                                            >
                                                Eliminar
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" className="usuarios-vacio">
                                        No se encontraron usuarios.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {modalAbierto && (
                <div className="usuarios-modal-overlay">
                    <div className="usuarios-modal">

                        <div className="usuarios-modal-header">
                            <h2>
                                {usuarioEditar
                                    ? 'Editar usuario'
                                    : 'Registrar usuario'}
                            </h2>

                            <button
                                type="button"
                                onClick={() => setModalAbierto(false)}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={guardarUsuario}>
                            <label>Nombre completo</label>
                            <input
                                type="text"
                                name="nombre"
                                value={formulario.nombre}
                                onChange={cambiarCampo}
                                required
                            />

                            <label>Correo electrónico</label>
                            <input
                                type="email"
                                name="correo"
                                value={formulario.correo}
                                onChange={cambiarCampo}
                                required
                            />

                            <label>
                                {usuarioEditar
                                    ? 'Nueva contraseña (opcional)'
                                    : 'Contraseña'}
                            </label>

                            <input
                                type="password"
                                name="password"
                                value={formulario.password}
                                onChange={cambiarCampo}
                                minLength="8"
                                required={!usuarioEditar}
                                placeholder={
                                    usuarioEditar
                                        ? 'Dejar vacío para conservar la actual'
                                        : 'Mínimo 8 caracteres'
                                }
                            />

                            <label>Rol</label>
                            <select
                                name="rol"
                                value={formulario.rol}
                                onChange={cambiarCampo}
                                required
                            >
                                <option value="administrador">Administrador</option>
                                <option value="donante">Donante</option>
                                <option value="organizacion">Organización</option>
                            </select>

                            {usuarioEditar && (
                                <>
                                    <label>Estado</label>
                                    <select
                                        name="estado"
                                        value={formulario.estado}
                                        onChange={cambiarCampo}
                                        required
                                    >
                                        <option value="activo">Activo</option>
                                        <option value="inactivo">Inactivo</option>
                                    </select>
                                </>
                            )}

                            <div className="usuarios-modal-actions">
                                <button
                                    type="button"
                                    className="btn-cancelar"
                                    onClick={() => setModalAbierto(false)}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="btn-guardar"
                                >
                                    {usuarioEditar
                                        ? 'Guardar cambios'
                                        : 'Registrar usuario'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Usuarios;
