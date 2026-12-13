
import { useEffect, useState } from 'react';
import {
    listarOrganizaciones,
    registrarOrganizacion,
    actualizarOrganizacion,
    eliminarOrganizacion
} from '../../services/organizacionService';
import { listarUsuarios } from '../../services/usuarioService';
import './Organizaciones.css';

const formularioInicial = {
    usuario_id: '',
    nombre_organizacion: '',
    tipo_organizacion: 'comedor_comunitario',
    telefono: '',
    documento: '',
    direccion: '',
    descripcion: ''
};

function Organizaciones() {
    const [organizaciones, setOrganizaciones] = useState([]);
    const [usuarios, setUsuarios] = useState([]);
    const [formulario, setFormulario] = useState(formularioInicial);
    const [busqueda, setBusqueda] = useState('');
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [organizacionEditando, setOrganizacionEditando] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        try {
            setCargando(true);
            setError('');

            const [respuestaOrganizaciones, respuestaUsuarios] =
                await Promise.all([
                    listarOrganizaciones(),
                    listarUsuarios()
                ]);

            setOrganizaciones(respuestaOrganizaciones.organizaciones || []);

            setUsuarios(
                (respuestaUsuarios.usuarios || []).filter(
                    usuario => usuario.rol === 'organizacion' &&
                    usuario.estado === 'activo'
                )
            );
        } catch (error) {
            console.error(error);
            setError(
                error.response?.data?.mensaje ||
                'No se pudieron cargar las organizaciones.'
            );
        } finally {
            setCargando(false);
        }
    };

    const organizacionesRegistradas = organizaciones.map(
        organizacion => Number(organizacion.usuario_id)
    );

    const usuariosDisponibles = usuarios.filter(
        usuario =>
            !organizacionesRegistradas.includes(Number(usuario.id))
    );

    const abrirFormularioNuevo = () => {
        setOrganizacionEditando(null);
        setFormulario(formularioInicial);
        setError('');
        setMostrarFormulario(true);
    };

    const abrirFormularioEditar = (organizacion) => {
        setOrganizacionEditando(organizacion.id);

        setFormulario({
            usuario_id: organizacion.usuario_id,
            nombre_organizacion: organizacion.nombre_organizacion || '',
            tipo_organizacion: organizacion.tipo_organizacion,
            telefono: organizacion.telefono || '',
            documento: organizacion.documento || '',
            direccion: organizacion.direccion || '',
            descripcion: organizacion.descripcion || ''
        });

        setError('');
        setMostrarFormulario(true);
    };

    const cerrarFormulario = () => {
        setMostrarFormulario(false);
        setOrganizacionEditando(null);
        setFormulario(formularioInicial);
        setError('');
    };

    const manejarCambio = (e) => {
        const { name, value } = e.target;

        setFormulario({
            ...formulario,
            [name]: value
        });
    };

    const manejarEnvio = async (e) => {
        e.preventDefault();

        try {
            setGuardando(true);
            setError('');

            const datos = {
                nombre_organizacion: formulario.nombre_organizacion.trim(),
                tipo_organizacion: formulario.tipo_organizacion,
                telefono: formulario.telefono.trim(),
                documento: formulario.documento.trim(),
                direccion: formulario.direccion.trim(),
                descripcion: formulario.descripcion.trim()
            };

            if (organizacionEditando) {
                await actualizarOrganizacion(organizacionEditando, datos);
                alert('Organización actualizada correctamente.');
            } else {
                await registrarOrganizacion({
                    ...datos,
                    usuario_id: Number(formulario.usuario_id)
                });

                alert('Organización registrada correctamente.');
            }

            cerrarFormulario();
            await cargarDatos();
        } catch (error) {
            console.error(error);
            setError(
                error.response?.data?.mensaje ||
                'Ocurrió un error al guardar la organización.'
            );
        } finally {
            setGuardando(false);
        }
    };

    const manejarEliminar = async (id, nombre) => {
        const confirmar = window.confirm(
            `¿Está seguro de eliminar la organización "${nombre}"?`
        );

        if (!confirmar) return;

        try {
            await eliminarOrganizacion(id);
            alert('Organización eliminada correctamente.');
            await cargarDatos();
        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.mensaje ||
                'No se pudo eliminar la organización.'
            );
        }
    };

    const organizacionesFiltradas = organizaciones.filter(organizacion => {
        const texto = busqueda.toLowerCase();

        return (
            organizacion.nombre_organizacion?.toLowerCase().includes(texto) ||
            organizacion.nombre?.toLowerCase().includes(texto) ||
            organizacion.correo?.toLowerCase().includes(texto) ||
            organizacion.documento?.toLowerCase().includes(texto) ||
            organizacion.tipo_organizacion?.toLowerCase().includes(texto)
        );
    });

    const nombreTipo = (tipo) => {
        const tipos = {
            comedor_comunitario: 'Comedor comunitario',
            albergue: 'Albergue',
            institucion_social: 'Institución social',
            otro: 'Otro'
        };

        return tipos[tipo] || tipo;
    };

    return (
        <div className="organizaciones-page">
            <div className="organizaciones-heading">
                <div>
                    <h2>Gestión de organizaciones</h2>
                    <p>Administra las organizaciones registradas en la plataforma.</p>
                </div>

                <button
                    className="organizaciones-btn-primary"
                    onClick={abrirFormularioNuevo}
                >
                    + Nueva organización
                </button>
            </div>

            <div className="organizaciones-summary">
                <div className="organizaciones-summary-card">
                    <span>Total de organizaciones</span>
                    <strong>{organizaciones.length}</strong>
                </div>
            </div>

            <div className="organizaciones-toolbar">
                <input
                    type="text"
                    placeholder="Buscar por organización, usuario o documento..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />
            </div>

            {error && !mostrarFormulario && (
                <div className="organizaciones-error">{error}</div>
            )}

            <div className="organizaciones-table-container">
                {cargando ? (
                    <p className="organizaciones-message">Cargando organizaciones...</p>
                ) : organizacionesFiltradas.length === 0 ? (
                    <p className="organizaciones-message">
                        No se encontraron organizaciones.
                    </p>
                ) : (
                    <table className="organizaciones-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Organización</th>
                                <th>Usuario responsable</th>
                                <th>Tipo</th>
                                <th>Teléfono</th>
                                <th>Documento</th>
                                <th>Dirección</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody>
                            {organizacionesFiltradas.map(organizacion => (
                                <tr key={organizacion.id}>
                                    <td>{organizacion.id}</td>
                                    <td>
                                        <strong>{organizacion.nombre_organizacion}</strong>
                                    </td>
                                    <td>
                                        <div>{organizacion.nombre}</div>
                                        <small>{organizacion.correo}</small>
                                    </td>
                                    <td>{nombreTipo(organizacion.tipo_organizacion)}</td>
                                    <td>{organizacion.telefono}</td>
                                    <td>{organizacion.documento || '—'}</td>
                                    <td>{organizacion.direccion}</td>
                                    <td>
                                        <div className="organizaciones-actions">
                                            <button
                                                className="organizaciones-btn-edit"
                                                onClick={() => abrirFormularioEditar(organizacion)}
                                            >
                                                Editar
                                            </button>

                                            <button
                                                className="organizaciones-btn-delete"
                                                onClick={() =>
                                                    manejarEliminar(
                                                        organizacion.id,
                                                        organizacion.nombre_organizacion
                                                    )
                                                }
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {mostrarFormulario && (
                <div className="organizaciones-modal-overlay">
                    <div className="organizaciones-modal">
                        <div className="organizaciones-modal-header">
                            <div>
                                <h3>
                                    {organizacionEditando
                                        ? 'Editar organización'
                                        : 'Registrar organización'}
                                </h3>
                                <p>Completa los datos solicitados.</p>
                            </div>

                            <button
                                type="button"
                                className="organizaciones-close"
                                onClick={cerrarFormulario}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={manejarEnvio}>
                            {!organizacionEditando && (
                                <div className="organizaciones-field">
                                    <label>Usuario responsable *</label>
                                    <select
                                        name="usuario_id"
                                        value={formulario.usuario_id}
                                        onChange={manejarCambio}
                                        required
                                    >
                                        <option value="">Seleccionar usuario</option>

                                        {usuariosDisponibles.map(usuario => (
                                            <option key={usuario.id} value={usuario.id}>
                                                {usuario.nombre} - {usuario.correo}
                                            </option>
                                        ))}
                                    </select>

                                    {usuariosDisponibles.length === 0 && (
                                        <small>
                                            No hay usuarios disponibles con el rol organización.
                                        </small>
                                    )}
                                </div>
                            )}

                            <div className="organizaciones-field">
                                <label>Nombre de la organización *</label>
                                <input
                                    type="text"
                                    name="nombre_organizacion"
                                    value={formulario.nombre_organizacion}
                                    onChange={manejarCambio}
                                    maxLength="150"
                                    required
                                />
                            </div>

                            <div className="organizaciones-field">
                                <label>Tipo de organización *</label>
                                <select
                                    name="tipo_organizacion"
                                    value={formulario.tipo_organizacion}
                                    onChange={manejarCambio}
                                    required
                                >
                                    <option value="comedor_comunitario">Comedor comunitario</option>
                                    <option value="albergue">Albergue</option>
                                    <option value="institucion_social">Institución social</option>
                                    <option value="otro">Otro</option>
                                </select>
                            </div>

                            <div className="organizaciones-form-grid">
                                <div className="organizaciones-field">
                                    <label>Teléfono *</label>
                                    <input
                                        type="tel"
                                        name="telefono"
                                        value={formulario.telefono}
                                        onChange={manejarCambio}
                                        maxLength="20"
                                        required
                                    />
                                </div>

                                <div className="organizaciones-field">
                                    <label>Documento</label>
                                    <input
                                        type="text"
                                        name="documento"
                                        value={formulario.documento}
                                        onChange={manejarCambio}
                                        maxLength="20"
                                    />
                                </div>
                            </div>

                            <div className="organizaciones-field">
                                <label>Dirección *</label>
                                <input
                                    type="text"
                                    name="direccion"
                                    value={formulario.direccion}
                                    onChange={manejarCambio}
                                    maxLength="180"
                                    required
                                />
                            </div>

                            <div className="organizaciones-field">
                                <label>Descripción</label>
                                <textarea
                                    name="descripcion"
                                    value={formulario.descripcion}
                                    onChange={manejarCambio}
                                    maxLength="1000"
                                    rows="3"
                                />
                            </div>

                            {error && (
                                <div className="organizaciones-error">{error}</div>
                            )}

                            <div className="organizaciones-modal-actions">
                                <button
                                    type="button"
                                    className="organizaciones-btn-cancel"
                                    onClick={cerrarFormulario}
                                    disabled={guardando}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="organizaciones-btn-primary"
                                    disabled={
                                        guardando ||
                                        (!organizacionEditando && usuariosDisponibles.length === 0)
                                    }
                                >
                                    {guardando
                                        ? 'Guardando...'
                                        : organizacionEditando
                                            ? 'Guardar cambios'
                                            : 'Registrar organización'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Organizaciones;
