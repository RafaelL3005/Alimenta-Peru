
import { useEffect, useState } from 'react';
import { listarMiHistorial } from '../../services/donantePortalService';
import './HistorialDonante.css';

function HistorialDonante() {
    const [entregas, setEntregas] = useState([]);
    const [total, setTotal] = useState(0);
    const [totalKg, setTotalKg] = useState(0);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        cargarHistorial();
    }, []);

    const cargarHistorial = async () => {
        try {
            setCargando(true);
            setError('');

            const respuesta = await listarMiHistorial();

            setEntregas(respuesta.entregas || []);
            setTotal(respuesta.total || 0);
            setTotalKg(respuesta.totalKg || 0);

        } catch (err) {
            console.error('Error al cargar historial:', err);
            setError(
                err.response?.data?.mensaje ||
                'No se pudo cargar tu historial de entregas'
            );
        } finally {
            setCargando(false);
        }
    };

    const formatearFecha = (fecha) => {
        if (!fecha) return 'No registrada';

        return new Date(fecha).toLocaleDateString('es-PE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            timeZone: 'UTC'
        });
    };

    if (cargando) {
        return (
            <div className="historial-donante">
                <p>Cargando historial de entregas...</p>
            </div>
        );
    }

    return (
        <div className="historial-donante">
            <div className="historial-encabezado">
                <div>
                    <h1>Mi historial de entregas</h1>
                    <p>
                        Consulta los alimentos que fueron entregados
                        a las organizaciones beneficiarias.
                    </p>
                </div>

                <button onClick={cargarHistorial}>
                    Actualizar
                </button>
            </div>

            {error && (
                <div className="historial-error">
                    {error}
                </div>
            )}

            <div className="historial-resumen">
                <div className="historial-tarjeta">
                    <span>Total de entregas</span>
                    <strong>{total}</strong>
                </div>

                <div className="historial-tarjeta">
                    <span>Total entregado en kg</span>
                    <strong>{Number(totalKg).toLocaleString('es-PE')} kg</strong>
                </div>
            </div>

            <div className="historial-tabla-contenedor">
                <h2>Detalle de entregas</h2>

                {entregas.length === 0 ? (
                    <div className="historial-vacio">
                        <h3>Aún no tienes entregas registradas</h3>
                        <p>
                            Aquí aparecerán las entregas realizadas
                            de tus donaciones cuando sean registradas.
                        </p>
                    </div>
                ) : (
                    <div className="historial-tabla-scroll">
                        <table className="historial-tabla">
                            <thead>
                                <tr>
                                    <th>Alimento</th>
                                    <th>Categoría</th>
                                    <th>Cantidad entregada</th>
                                    <th>Organización beneficiada</th>
                                    <th>Fecha de entrega</th>
                                    <th>Observación</th>
                                </tr>
                            </thead>

                            <tbody>
                                {entregas.map((entrega) => (
                                    <tr key={entrega.entrega_id}>
                                        <td>{entrega.nombre_alimento}</td>
                                        <td>{entrega.categoria}</td>
                                        <td>
                                            {entrega.cantidad_entregada} {entrega.unidad}
                                        </td>
                                        <td>{entrega.nombre_organizacion}</td>
                                        <td>{formatearFecha(entrega.fecha_entrega)}</td>
                                        <td>{entrega.observacion || 'Sin observaciones'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default HistorialDonante;
