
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
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');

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

    const cambiarEstado = async (solicitud, nuevoEstado) => {
        const confirmacion = window.confirm(
            `¿Estás seguro de cambiar la solicitud N.º ${solicitud.id} a ${nuevoEstado}?`
        );

        if (!confirmacion) return;

        try {
            setMensaje('');
            setError('');

            await actualizarSolicitud(solicitud.id, {
                cantidad_solicitada: Number(solicitud.cantidad_solicitada),
                estado: nuevoEstado
            });

            setMensaje('Estado de la solicitud actualizado correctamente.');
            await cargarSolicitudes();
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.mensaje ||
                'No se pudo actualizar la solicitud.'
            );
        }
    };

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

    const obtenerClaseEstado = (estado) => {
        return `estado estado-${estado}`;
    };

    const formatearFecha = (fecha) => {
        if (!fecha) return '-';

        return new Date(fecha).toLocaleDateString('es-PE');
    };

    return (
        <div className="solicitudes-page">
            <div className="solicitudes-header">
                <div>
                    <h1>Solicitudes</h1>
                    <p>Gestiona las solicitudes de alimentos de las organizaciones.</p>
                </div>

                <button
                    className="btn-actualizar"
                    onClick={cargarSolicitudes}
                >
                    Actualizar
                </button>
            </div>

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

            {mensaje && (
                <div className="solicitud-mensaje">
                    {mensaje}
                </div>
            )}

            {error && (
                <div className="solicitud-error">
                    {error}
                </div>
            )}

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
                                    <td>#{solicitud.id}</td>

                                    <td>
                                        {solicitud.nombre_organizacion}
                                    </td>

                                    <td>
                                        {solicitud.nombre_alimento}
                                    </td>

                                    <td>
                                        {solicitud.cantidad_solicitada} {solicitud.unidad}
                                    </td>

                                    <td>
                                        {solicitud.cantidad_entregada || 0} {solicitud.unidad}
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
                                                >
                                                    Aprobar
                                                </button>

                                                <button
                                                    className="btn-rechazar"
                                                    onClick={() => cambiarEstado(solicitud, 'rechazada')}
                                                >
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
        </div>
    );
}

export default Solicitudes;
