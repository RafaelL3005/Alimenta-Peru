
import { useEffect, useState } from 'react';

import {
    listarDonantes,
    registrarDonante,
    actualizarDonante,
    eliminarDonante
} from '../../services/donanteService';

import { listarUsuarios } from '../../services/usuarioService';

import './Donantes.css';

function Donantes() {
    const [donantes, setDonantes] = useState([]);
    const [usuariosDisponibles, setUsuariosDisponibles] = useState([]);

    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');

    const [modalAbierto, setModalAbierto] = useState(false);
    const [donanteEditar, setDonanteEditar] = useState(null);

    const [formulario, setFormulario] = useState({
        usuario_id: '',
        tipo_donante: 'persona',
        telefono: '',
        documento: '',
        direccion: ''
    });

    const cargarDatos = async () => {
        try {
            setCargando(true);
            setError('');

            const [respuestaDonantes, respuestaUsuarios] =
                await Promise.all([
                    listarDonantes(),
                    listarUsuarios()
                ]);

            setDonantes(respuestaDonantes.donantes || []);

            const usuarios = respuestaUsuarios.usuarios || [];

            const usuariosConPerfil = new Set(
                (respuestaDonantes.donantes || []).map(
                    (donante) => Number(donante.usuario_id)
                )
            );

            const disponibles = usuarios.filter(
                (usuario) =>
                    usuario.rol === 'donante' &&
                    !usuariosConPerfil.has(Number(usuario.id)) &&
                    usuario.estado === 'activo'
            );

            setUsuariosDisponibles(disponibles);

        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'No se pudieron cargar los datos de los donantes.'
            );
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarDatos();
    }, []);

    const cambiarCampo = (e) => {
        const { name, value } = e.target;

        setFormulario((anterior) => ({
            ...anterior,
            [name]: value
        }));
    };

    const abrirRegistro = () => {
        setDonanteEditar(null);

        setFormulario({
            usuario_id: '',
            tipo_donante: 'persona',
            telefono: '',
            documento: '',
            direccion: ''
        });

        setError('');
        setMensaje('');
        setModalAbierto(true);
    };

    const abrirEdicion = (donante) => {
        setDonanteEditar(donante);

        setFormulario({
            usuario_id: donante.usuario_id,
            tipo_donante: donante.tipo_donante,
            telefono: donante.telefono || '',
            documento: donante.documento || '',
            direccion: donante.direccion || ''
        });

        setError('');
        setMensaje('');
        setModalAbierto(true);
    };

    const guardarDonante = async (e) => {
        e.preventDefault();

        setError('');
        setMensaje('');

        try {
            if (donanteEditar) {
                const datos = {
                    tipo_donante: formulario.tipo_donante,
                    telefono: formulario.telefono,
                    documento: formulario.documento,
                    direccion: formulario.direccion
                };

                const respuesta = await actualizarDonante(
                    donanteEditar.id,
                    datos
                );

                setMensaje(
                    respuesta.mensaje || 'Donante actualizado correctamente.'
                );

            } else {
                if (!formulario.usuario_id) {
                    setError('Seleccione un usuario para registrar el donante.');
                    return;
                }

                const datos = {
                    ...formulario,
                    usuario_id: Number(formulario.usuario_id)
                };

                const respuesta = await registrarDonante(datos);

                setMensaje(
                    respuesta.mensaje || 'Donante registrado correctamente.'
                );
            }

            setModalAbierto(false);
            await cargarDatos();

        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'No se pudo guardar el donante.'
            );
        }
    };

    const confirmarEliminacion = async (donante) => {
        const confirmar = window.confirm(
            `¿Deseas eliminar el registro de donante de ${donante.nombre}?`
        );

        if (!confirmar) return;

        setError('');
        setMensaje('');

        try {
            const respuesta = await eliminarDonante(donante.id);

            setMensaje(
                respuesta.mensaje || 'Donante eliminado correctamente.'
            );

            await cargarDatos();

        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'No se pudo eliminar el donante.'
            );
        }
    };

    const donantesFiltrados = donantes.filter((donante) => {
        const texto = busqueda.toLowerCase();

        return (
            donante.nombre?.toLowerCase().includes(texto) ||
            donante.correo?.toLowerCase().includes(texto) ||
            donante.documento?.toLowerCase().includes(texto) ||
            donante.telefono?.toLowerCase().includes(texto) ||
            donante.tipo_donante?.toLowerCase().includes(texto)
        );
    });

    return (
        <div className="donantes-page">

            <div className="donantes-heading">
                <div>
                    <h1>Gestión de donantes</h1>
                    <p>Administra las personas y empresas donantes.</p>
                </div>

                <button
                    className="donante-btn-nuevo"
                    onClick={abrirRegistro}
                >
                    + Nuevo donante
                </button>
            </div>

            {mensaje && (
                <div className="donantes-mensaje">{mensaje}</div>
            )}

            {error && (
                <div className="donantes-error">{error}</div>
            )}

            <div className="donantes-toolbar">
                <input
                    type="text"
                    placeholder="Buscar por nombre, correo, documento o teléfono..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />

                <span>Total de donantes: {donantes.length}</span>
            </div>

            <div className="donantes-table-container">
                {cargando ? (
                    <p className="donantes-loading">Cargando donantes...</p>
                ) : (
                    <table className="donantes-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Donante</th>
                                <th>Correo</th>
                                <th>Tipo</th>
                                <th>Teléfono</th>
                                <th>Documento</th>
                                <th>Dirección</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody>
                            {donantesFiltrados.length > 0 ? (
                                donantesFiltrados.map((donante) => (
                                    <tr key={donante.id}>
                                        <td>{donante.id}</td>
                                        <td>{donante.nombre}</td>
                                        <td>{donante.correo}</td>
                                        <td>
                                            <span className={`donante-tipo tipo-${donante.tipo_donante}`}>
                                                {donante.tipo_donante}
                                            </span>
                                        </td>
                                        <td>{donante.telefono}</td>
                                        <td>{donante.documento || '—'}</td>
                                        <td>{donante.direccion}</td>
                                        <td className="donantes-acciones">
                                            <button
                                                className="donante-btn-editar"
                                                onClick={() => abrirEdicion(donante)}
                                            >
                                                Editar
                                            </button>

                                            <button
                                                className="donante-btn-eliminar"
                                                onClick={() => confirmarEliminacion(donante)}
                                            >
                                                Eliminar
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="8" className="donantes-vacio">
                                        No se encontraron donantes.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {modalAbierto && (
                <div className="donantes-modal-overlay">
                    <div className="donantes-modal">

                        <div className="donantes-modal-header">
                            <h2>
                                {donanteEditar
                                    ? 'Editar donante'
                                    : 'Registrar donante'}
                            </h2>

                            <button
                                type="button"
                                onClick={() => setModalAbierto(false)}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={guardarDonante}>

                            {!donanteEditar && (
                                <>
                                    <label>Usuario asociado</label>

                                    <select
                                        name="usuario_id"
                                        value={formulario.usuario_id}
                                        onChange={cambiarCampo}
                                        required
                                    >
                                        <option value="">
                                            Seleccione un usuario
                                        </option>

                                        {usuariosDisponibles.map((usuario) => (
                                            <option
                                                key={usuario.id}
                                                value={usuario.id}
                                            >
                                                {usuario.nombre} - {usuario.correo}
                                            </option>
                                        ))}
                                    </select>

                                    {usuariosDisponibles.length === 0 && (
                                        <p className="donantes-ayuda">
                                            No hay cuentas activas con rol de donante
                                            disponibles. Primero registre un usuario
                                            con ese rol en Gestión de usuarios.
                                        </p>
                                    )}
                                </>
                            )}

                            {donanteEditar && (
                                <div className="donantes-usuario-info">
                                    <strong>Usuario asociado:</strong>
                                    <p>{donanteEditar.nombre}</p>
                                    <small>{donanteEditar.correo}</small>
                                </div>
                            )}

                            <label>Tipo de donante</label>
                            <select
                                name="tipo_donante"
                                value={formulario.tipo_donante}
                                onChange={cambiarCampo}
                                required
                            >
                                <option value="persona">Persona</option>
                                <option value="empresa">Empresa</option>
                            </select>

                            <label>Teléfono</label>
                            <input
                                type="tel"
                                name="telefono"
                                value={formulario.telefono}
                                onChange={cambiarCampo}
                                placeholder="Ej. 987654321"
                                pattern="[0-9+\-\s()]{7,20}"
                                required
                            />

                            <label>Documento</label>
                            <input
                                type="text"
                                name="documento"
                                value={formulario.documento}
                                onChange={cambiarCampo}
                                maxLength="20"
                                placeholder="DNI o RUC (opcional)"
                            />

                            <label>Dirección</label>
                            <textarea
                                name="direccion"
                                value={formulario.direccion}
                                onChange={cambiarCampo}
                                maxLength="180"
                                rows="3"
                                required
                            />

                            <div className="donantes-modal-actions">
                                <button
                                    type="button"
                                    className="donante-btn-cancelar"
                                    onClick={() => setModalAbierto(false)}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="donante-btn-guardar"
                                    disabled={
                                        !donanteEditar &&
                                        usuariosDisponibles.length === 0
                                    }
                                >
                                    {donanteEditar
                                        ? 'Guardar cambios'
                                        : 'Registrar donante'}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Donantes;
