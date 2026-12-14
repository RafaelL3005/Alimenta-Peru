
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
            setSolicitudes(respuesta.solicitudes || []);
        } catch (err) {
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

    const coloresEstado = {
        pendiente: 'warning',
        aprobada: 'success',
        rechazada: 'danger',
        entregada: 'primary',
        cancelada: 'secondary'
    };

    const formatearFecha = (fecha) => {
        if (!fecha) return 'No disponible';

        return new Date(fecha).toLocaleDateString('es-PE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const totalSolicitado = solicitudes.reduce(
        (total, solicitud) =>
            total + Number(solicitud.cantidad_solicitada || 0),
        0
    );

    const totalEntregado = solicitudes.reduce(
        (total, solicitud) =>
            total + Number(solicitud.cantidad_entregada || 0),
        0
    );

    if (cargando) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-success"></div>
                <p className="mt-2">Cargando solicitudes...</p>
            </div>
        );
    }

    return (
        <div className="container-fluid py-3">

            <div className="mb-4">
                <h2 className="fw-bold">
                    Mis solicitudes
                </h2>

                <p className="text-muted">
                    Consulta el estado y seguimiento de tus solicitudes de alimentos.
                </p>
            </div>

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {!error && (
                <>
                    {/* RESUMEN */}
                    <div className="row g-3 mb-4">

                        <div className="col-12 col-md-4">
                            <div className="card border-0 shadow-sm h-100">
                                <div className="card-body">
                                    <p className="text-muted mb-1">
                                        Total de solicitudes
                                    </p>

                                    <h3 className="fw-bold text-success">
                                        {solicitudes.length}
                                    </h3>
                                </div>
                            </div>
                        </div>

                        <div className="col-12 col-md-4">
                            <div className="card border-0 shadow-sm h-100">
                                <div className="card-body">
                                    <p className="text-muted mb-1">
                                        Cantidad solicitada
                                    </p>

                                    <h3 className="fw-bold">
                                        {totalSolicitado.toFixed(2)}
                                    </h3>
                                </div>
                            </div>
                        </div>

                        <div className="col-12 col-md-4">
                            <div className="card border-0 shadow-sm h-100">
                                <div className="card-body">
                                    <p className="text-muted mb-1">
                                        Cantidad entregada
                                    </p>

                                    <h3 className="fw-bold text-primary">
                                        {totalEntregado.toFixed(2)}
                                    </h3>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* TABLA */}
                    <div className="card border-0 shadow-sm">

                        <div className="card-header bg-white py-3">
                            <h5 className="mb-0 fw-bold">
                                Historial de solicitudes
                            </h5>
                        </div>

                        <div className="card-body">

                            {solicitudes.length === 0 ? (
                                <div className="text-center py-4">
                                    <i className="bi bi-inbox fs-1 text-muted"></i>

                                    <p className="mt-2 mb-0">
                                        Todavía no tienes solicitudes registradas.
                                    </p>
                                </div>
                            ) : (
                                <div className="table-responsive">

                                    <table className="table table-hover align-middle">

                                        <thead className="table-light">
                                            <tr>
                                                <th>Código</th>
                                                <th>Alimento</th>
                                                <th>Categoría</th>
                                                <th>Solicitado</th>
                                                <th>Entregado</th>
                                                <th>Fecha</th>
                                                <th>Estado</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {solicitudes.map(solicitud => (
                                                <tr key={solicitud.id}>

                                                    <td>
                                                        #{solicitud.id}
                                                    </td>

                                                    <td className="fw-semibold">
                                                        {solicitud.nombre_alimento}
                                                    </td>

                                                    <td>
                                                        {solicitud.categoria}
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
                                                        <span className={`badge text-bg-${coloresEstado[solicitud.estado] || 'secondary'}`}>
                                                            {solicitud.estado}
                                                        </span>
                                                    </td>

                                                </tr>
                                            ))}
                                        </tbody>

                                    </table>

                                </div>
                            )}

                        </div>
                    </div>

                    {/* OBSERVACIONES */}
                    {solicitudes.some(s => s.observacion) && (
                        <div className="card border-0 shadow-sm mt-4">
                            <div className="card-body">
                                <h5 className="fw-bold mb-3">
                                    Observaciones de las solicitudes
                                </h5>

                                {solicitudes
                                    .filter(s => s.observacion)
                                    .map(solicitud => (
                                        <div
                                            key={solicitud.id}
                                            className="border-bottom py-2"
                                        >
                                            <strong>
                                                Solicitud #{solicitud.id}
                                            </strong>

                                            <p className="text-muted mb-0">
                                                {solicitud.observacion}
                                            </p>
                                        </div>
                                    ))}
                            </div>
                        </div>
                    )}
                </>
            )}

        </div>
    );
}

export default MisSolicitudes;
