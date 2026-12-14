
import { useEffect, useState } from 'react';
import { listarSolicitudes } from '../../services/solicitudService';

function MisSolicitudes() {
    const [solicitudes, setSolicitudes] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    const cargarSolicitudes = async () => {
        try {
            setCargando(true);
            setError('');

            const respuesta = await listarSolicitudes();
            setSolicitudes(
                Array.isArray(respuesta)
                    ? respuesta
                    : respuesta.solicitudes || []
            );
        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'No se pudieron cargar tus solicitudes.'
            );
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarSolicitudes();
    }, []);

    const obtenerColorEstado = (estado) => {
        const colores = {
            pendiente: 'warning',
            aprobada: 'success',
            rechazada: 'danger',
            entregada: 'primary',
            cancelada: 'secondary'
        };

        return colores[estado] || 'secondary';
    };

    if (cargando) {
        return <p>Cargando solicitudes...</p>;
    }

    return (
        <div className="container-fluid py-3">
            <div className="mb-4">
                <h2>Mis solicitudes</h2>
                <p className="text-muted">
                    Consulta las solicitudes de alimentos realizadas por tu organización.
                </p>
            </div>

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            {!error && solicitudes.length === 0 ? (
                <div className="alert alert-info">
                    Todavía no has registrado solicitudes.
                </div>
            ) : (
                <div className="card shadow-sm border-0">
                    <div className="card-body">
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>N.º</th>
                                        <th>Alimento</th>
                                        <th>Cantidad solicitada</th>
                                        <th>Fecha</th>
                                        <th>Estado</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {solicitudes.map((solicitud, index) => (
                                        <tr key={solicitud.id}>
                                            <td>{index + 1}</td>
                                            <td>
                                                {solicitud.nombre_alimento ||
                                                    solicitud.nombre ||
                                                    `Alimento #${solicitud.alimento_id}`}
                                            </td>
                                            <td>
                                                {solicitud.cantidad_solicitada}
                                            </td>
                                            <td>
                                                {solicitud.fecha_solicitud
                                                    ? new Date(
                                                        solicitud.fecha_solicitud
                                                    ).toLocaleDateString('es-PE')
                                                    : 'No disponible'}
                                            </td>
                                            <td>
                                                <span className={`badge text-bg-${obtenerColorEstado(solicitud.estado)}`}>
                                                    {solicitud.estado}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default MisSolicitudes;
