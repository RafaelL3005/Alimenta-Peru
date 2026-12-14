
import { useEffect, useState } from 'react';
import {
    listarSolicitudes,
    actualizarSolicitud
} from '../../services/solicitudService';
import './Solicitudes.css';

function Solicitudes() {
    const [solicitudes, setSolicitudes] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [filtroEstado, setFiltroEstado] = useState('todos');
    const [cargando, setCargando] = useState(true);
    const [procesando, setProcesando] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');

    // CARGAR SOLICITUDES
    const cargarSolicitudes = async () => {
        try {
            setCargando(true);
            setError('');

            const respuesta = await listarSolicitudes();
            setSolicitudes(respuesta.solicitudes || []);
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.mensaje ||
                'No se pudieron cargar las solicitudes.'
            );
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarSolicitudes();
    }, []);

    // APROBAR O RECHAZAR SOLICITUD
    const cambiarEstado = async (solicitud, nuevoEstado) => {
        const confirmacion = window.confirm(
            `¿Estás seguro de ${nuevoEstado === 'aprobada' ? 'aprobar' : 'rechazar'} la solicitud N.º ${solicitud.id}?`
        );

        if (!confirmacion) return;

        try {
            setProcesando(solicitud.id);
            setMensaje('');
            setError('');

            await actualizarSolicitud(solicitud.id, {
                cantidad_solicitada: Number(solicitud.cantidad_solicitada),
                observacion: solicitud.observacion || '',
                estado: nuevoEstado
            });

            setMensaje(
                `La solicitud N.º ${solicitud.id} fue ${
                    nuevoEstado === 'aprobada' ? 'aprobada' : 'rechazada'
                } correctamente.`
            );

            await cargarSolicitudes();

        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.mensaje ||
                'No se pudo actualizar la solicitud.'
            );
        } finally {
            setProcesando(null);
        }
    };

    // FILTRAR SOLICITUDES
    const solicitudesFiltradas = solicitudes.filter((solicitud) => {
        const texto = busqueda.toLowerCase();

        const coincideBusqueda =
            String(solicitud.id).includes(texto) ||
            (solicitud.nombre_organizacion || '').toLowerCase().includes(texto) ||
            (solicitud.nombre_alimento || '').toLowerCase().includes(texto);

        const coincideEstado =
            filtroEstado === 'todos' ||
            solicitud.estado === filtroEstado;

        return coincideBusqueda && coincideEstado;
    });

    // COLORES DE ESTADOS
    const obtenerClaseEstado = (estado) => {
        const clases = {
            pendiente: 'estado estado-pendiente',
            aprobada: 'estado estado-aprobada',
            rechazada: 'estado estado-rechazada',
            entregada: 'estado estado-entregada',
            cancelada: 'estado estado-cancelada'
        };

        return clases[estado] || 'estado';
    };

    // FORMATEAR FECHA
    const formatearFecha = (fecha) => {
        if (!fecha) return '-';

        return new Date(fecha).toLocaleDateString('es-PE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    return (
        <div className="solicitudes-page">

            {/* ENCABEZADO */}
            <div className="solicitudes-header">
                <div>
                    <h1>Solicitudes</h1>
                    <p>
                        Gestiona las solicitudes de alimentos de las organizaciones.
                    </p>
                </div>

                <button
                    className="btn-actualizar"
                    onClick={cargarSolicitudes}
                    disabled={cargando}
                >
                    <i className="bi bi-arrow-clockwise me-1"></i>
                    Actualizar
                </button>
            </div>

            {/* RESUMEN */}
            <div className="solicitudes-resumen">

                <div className="solicitud-card">
                    <span>Total de solicitudes</span>
                    <strong>{solicitudes.length}</strong>
                </div>

                <div className="solicitud-card">
                    <span>Pendientes</span>
                    <strong>
                        {solicitudes.filter(s => s.estado === 'pendiente').length}
                    </strong>
                </div>

                <div className="solicitud-card">
                    <span>Aprobadas</span>
                    <strong>
                        {solicitudes.filter(s => s.estado === 'aprobada').length}
                    </strong>
                </div>

                <div className="solicitud-card">
                    <span>Entregadas</span>
                    <strong>
                        {solicitudes.filter(s => s.estado === 'entregada').length}
                    </strong>
                </div>

            </div>

            {/* MENSAJES */}
            {mensaje && (
                <div className="solicitud-mensaje">
                    <i className="bi bi-check-circle me-2"></i>
                    {mensaje}
                </div>
            )}

            {error && (
                <div className="solicitud-error">
                    <i className="bi bi-exclamation-circle me-2"></i>
                    {error}
                </div>
            )}

            {/* FILTROS */}
            <div className="solicitudes-filtros">

                <input
                    type="text"
                    placeholder="Buscar por organización, alimento o ID..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />

                <select
                    value={filtroEstado}
                    onChange={(e) => setFiltroEstado(e.target.value)}
                >
                    <option value="todos">Todos los estados</option>
                    <option value="pendiente">Pendientes</option>
                    <option value="aprobada">Aprobadas</option>
                    <option value="rechazada">Rechazadas</option>
                    <option value="entregada">Entregadas</option>
                    <option value="cancelada">Canceladas</option>
                </select>

            </div>

            {/* TABLA */}
            <div className="solicitudes-tabla-contenedor">

                <table className="solicitudes-tabla">

                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Organización</th>
                            <th>Alimento</th>
                            <th>Cantidad</th>
                            <th>Entregado</th>
                            <th>Fecha</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody>

                        {cargando ? (
                            <tr>
                                <td colSpan="8" className="tabla-vacia">
                                    Cargando solicitudes...
                                </td>
                            </tr>
                        ) : solicitudesFiltradas.length === 0 ? (
                            <tr>
                                <td colSpan="8" className="tabla-vacia">
                                    No se encontraron solicitudes.
                                </td>
                            </tr>
                        ) : (
                            solicitudesFiltradas.map((solicitud) => (

                                <tr key={solicitud.id}>

                                    <td>
                                        <strong>#{solicitud.id}</strong>
                                    </td>

                                    <td>
                                        {solicitud.nombre_organizacion}
                                    </td>

                                    <td>
                                        <strong>
                                            {solicitud.nombre_alimento}
                                        </strong>
                                        <small className="d-block text-muted">
                                            {solicitud.categoria}
                                        </small>
                                    </td>

                                    <td>
                                        {solicitud.cantidad_solicitada} {solicitud.unidad}
                                    </td>

                                    <td>
                                        {Number(solicitud.cantidad_entregada || 0)} {solicitud.unidad}
                                    </td>

                                    <td>
                                        {formatearFecha(solicitud.fecha_solicitud)}
                                    </td>

                                    <td>
                                        <span className={obtenerClaseEstado(solicitud.estado)}>
                                            {solicitud.estado}
                                        </span>
                                    </td>

                                    <td>
                                        {solicitud.estado === 'pendiente' ? (

                                            <div className="solicitud-acciones">

                                                <button
                                                    className="btn-aprobar"
                                                    onClick={() => cambiarEstado(solicitud, 'aprobada')}
                                                    disabled={procesando !== null}
                                                >
                                                    {procesando === solicitud.id ? (
                                                        'Procesando...'
                                                    ) : (
                                                        <>
                                                            <i className="bi bi-check-lg me-1"></i>
                                                            Aprobar
                                                        </>
                                                    )}
                                                </button>

                                                <button
                                                    className="btn-rechazar"
                                                    onClick={() => cambiarEstado(solicitud, 'rechazada')}
                                                    disabled={procesando !== null}
                                                >
                                                    <i className="bi bi-x-lg me-1"></i>
                                                    Rechazar
                                                </button>

                                            </div>

                                        ) : (
                                            <span className="sin-acciones">
                                                Sin acciones
                                            </span>
                                        )}
                                    </td>

                                </tr>

                            ))
                        )}

                    </tbody>

                </table>

            </div>

            <div className="mt-3 text-muted">
                Mostrando {solicitudesFiltradas.length} de {solicitudes.length} solicitudes.
            </div>

        </div>
    );
}

export default Solicitudes;
