
import { useEffect, useState } from 'react';

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

import { obtenerResumen } from '../../services/reporteService';
import './Dashboard.css';

function Dashboard() {
    const [resumen, setResumen] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const cargarResumen = async () => {
            try {
                const datos = await obtenerResumen();
                setResumen(datos);
            } catch (err) {
                setError(
                    err.response?.data?.mensaje ||
                    'No se pudieron cargar las estadísticas.'
                );
            } finally {
                setCargando(false);
            }
        };

        cargarResumen();
    }, []);

    if (cargando) {
        return <p>Cargando estadísticas...</p>;
    }

    if (error) {
        return <p className="dashboard-error">{error}</p>;
    }

    const tarjetas = [
        {
            titulo: 'Donantes registrados',
            valor: resumen.donantes.total_donantes
        },
        {
            titulo: 'Organizaciones',
            valor: resumen.organizaciones.total_organizaciones
        },
        {
            titulo: 'Alimentos disponibles',
            valor: resumen.alimentos.alimentos_disponibles
        },
        {
            titulo: 'Total de solicitudes',
            valor: resumen.solicitudes.total_solicitudes
        }
    ];

    return (
        <div className="dashboard">

            <div className="dashboard-heading">
                <h1>Dashboard</h1>
                <p>
                    Bienvenido al sistema de gestión de Alimenta Perú.
                </p>
            </div>

            {/* TARJETAS ESTADÍSTICAS */}
            <div className="dashboard-cards">
                {tarjetas.map((tarjeta) => (
                    <div className="dashboard-card" key={tarjeta.titulo}>
                        <span>{tarjeta.titulo}</span>
                        <h2>{tarjeta.valor ?? 0}</h2>
                    </div>
                ))}
            </div>

            {/* GRÁFICA DE DISTRIBUCIÓN */}
            <div className="dashboard-chart">
                <h2>Distribución de alimentos</h2>
                <p>
                    Cantidad de alimentos entregados según su unidad de medida.
                </p>

                {resumen.distribucion?.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={resumen.distribucion}>
                            <CartesianGrid strokeDasharray="3 3" />

                            <XAxis dataKey="unidad" />

                            <YAxis />

                            <Tooltip />

                            <Bar
                                dataKey="cantidad_distribuida"
                                fill="#286447"
                                radius={[6, 6, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <p>
                        Aún no hay alimentos distribuidos para mostrar.
                    </p>
                )}
            </div>

            {/* ESTADO DE SOLICITUDES */}
            <div className="dashboard-details">
                <div className="dashboard-welcome">
                    <h2>Estado de las solicitudes</h2>

                    <p>
                        Pendientes: {resumen.solicitudes.pendientes ?? 0}
                    </p>

                    <p>
                        Aprobadas: {resumen.solicitudes.aprobadas ?? 0}
                    </p>

                    <p>
                        Rechazadas: {resumen.solicitudes.rechazadas ?? 0}
                    </p>

                    <p>
                        Entregadas: {resumen.solicitudes.entregadas ?? 0}
                    </p>

                    <p>
                        Canceladas: {resumen.solicitudes.canceladas ?? 0}
                    </p>
                </div>

                {/* RESUMEN DE ENTREGAS */}
                <div className="dashboard-welcome">
                    <h2>Resumen de entregas</h2>

                    <p>
                        Total de entregas: {resumen.entregas.total_entregas}
                    </p>

                    <p>
                        Cantidad distribuida: {resumen.entregas.cantidad_distribuida}
                    </p>

                    <p>
                        Organizaciones beneficiadas:{' '}
                        {resumen.organizaciones_beneficiadas.organizaciones_beneficiadas}
                    </p>
                </div>
            </div>

            {/* INVENTARIO */}
            <div className="dashboard-welcome">
                <h2>Inventario de alimentos</h2>

                <p>
                    Total registrados: {resumen.alimentos.total_alimentos ?? 0}
                </p>

                <p>
                    Disponibles: {resumen.alimentos.alimentos_disponibles ?? 0}
                </p>

                <p>
                    Reservados: {resumen.alimentos.alimentos_reservados ?? 0}
                </p>

                <p>
                    Entregados: {resumen.alimentos.alimentos_entregados ?? 0}
                </p>
            </div>

        </div>
    );
}

export default Dashboard;
