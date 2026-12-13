
import { useEffect, useState } from 'react';
import { listarMisDonaciones } from '../../services/donantePortalService';
import './DashboardDonante.css';

function DashboardDonante() {
    const [donaciones, setDonaciones] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const cargarDonaciones = async () => {
            try {
                const respuesta = await listarMisDonaciones();
                setDonaciones(respuesta.alimentos || []);
            } catch (error) {
                console.error(error);
                setError(
                    error.response?.data?.mensaje ||
                    'No se pudieron cargar tus donaciones.'
                );
            } finally {
                setCargando(false);
            }
        };

        cargarDonaciones();
    }, []);

    const total = donaciones.length;

    const disponibles = donaciones.filter(
        alimento => alimento.estado === 'disponible'
    ).length;

    const reservadas = donaciones.filter(
        alimento => alimento.estado === 'reservado'
    ).length;

    const entregadas = donaciones.filter(
        alimento => alimento.estado === 'entregado'
    ).length;

    const tarjetas = [
        { titulo: 'Total de donaciones', valor: total },
        { titulo: 'Disponibles', valor: disponibles },
        { titulo: 'Reservadas', valor: reservadas },
        { titulo: 'Entregadas', valor: entregadas }
    ];

    if (cargando) {
        return <p>Cargando información de tus donaciones...</p>;
    }

    return (
        <div className="dashboard-donante">
            <div className="dashboard-donante-title">
                <h2>Mi resumen</h2>
                <p>Consulta el estado de tus contribuciones.</p>
            </div>

            {error && <div className="donante-error">{error}</div>}

            <div className="donante-stats">
                {tarjetas.map((tarjeta) => (
                    <div className="donante-stat-card" key={tarjeta.titulo}>
                        <span>{tarjeta.titulo}</span>
                        <strong>{tarjeta.valor}</strong>
                    </div>
                ))}
            </div>

            <div className="donante-recent">
                <h3>Mis donaciones recientes</h3>

                {donaciones.length === 0 ? (
                    <p>Aún no has registrado donaciones.</p>
                ) : (
                    <div className="donante-table-container">
                        <table className="donante-table">
                            <thead>
                                <tr>
                                    <th>Alimento</th>
                                    <th>Categoría</th>
                                    <th>Cantidad</th>
                                    <th>Estado</th>
                                </tr>
                            </thead>

                            <tbody>
                                {donaciones.slice(0, 5).map((alimento) => (
                                    <tr key={alimento.id}>
                                        <td>{alimento.nombre}</td>
                                        <td>{alimento.categoria}</td>
                                        <td>
                                            {alimento.cantidad} {alimento.unidad}
                                        </td>
                                        <td>
                                            <span className={`donante-status ${alimento.estado}`}>
                                                {alimento.estado}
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
    );
}

export default DashboardDonante;
