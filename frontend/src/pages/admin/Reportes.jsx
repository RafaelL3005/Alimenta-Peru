
import { useEffect, useState } from 'react';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from 'recharts';

import { obtenerResumen } from '../../services/reporteService';
import './Reportes.css';

function Reportes() {
    const [resumen, setResumen] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    const cargarReporte = async () => {
        try {
            setCargando(true);
            setError('');

            const datos = await obtenerResumen();
            setResumen(datos);
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.mensaje ||
                'No se pudieron cargar los reportes.'
            );
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarReporte();
    }, []);

    if (cargando) {
        return (
            <div className="reportes-page">
                <p>Cargando reportes...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="reportes-page">
                <h1>Reportes</h1>
                <div className="reporte-error">{error}</div>
                <button onClick={cargarReporte}>
                    Volver a intentar
                </button>
            </div>
        );
    }

    if (!resumen) {
        return <p>No hay información disponible.</p>;
    }

    const datosGrafico = Array.isArray(resumen.distribucion)
        ? resumen.distribucion.map(item => ({
            unidad: item.unidad,
            cantidad: Number(item.cantidad_distribuida)
        }))
        : [];

    return (
        <div className="reportes-page">

            <div className="reportes-header">
                <div>
                    <h1>Reportes estadísticos</h1>
                    <p>
                        Resumen general de donaciones y distribución
                        de alimentos de Alimenta Perú.
                    </p>
                </div>

                <button
                    className="btn-actualizar-reporte"
                    onClick={cargarReporte}
                >
                    Actualizar reportes
                </button>
            </div>

            <div className="reportes-resumen">

                <div className="reporte-card">
                    <span>Total de donantes</span>
                    <strong>
                        {resumen.donantes?.total_donantes ?? 0}
                    </strong>
                </div>

                <div className="reporte-card">
                    <span>Organizaciones registradas</span>
                    <strong>
                        {resumen.organizaciones?.total_organizaciones ?? 0}
                    </strong>
                </div>

                <div className="reporte-card">
                    <span>Alimentos disponibles</span>
                    <strong>
                        {resumen.alimentos?.alimentos_disponibles ?? 0}
                    </strong>
                </div>

                <div className="reporte-card">
                    <span>Total de solicitudes</span>
                    <strong>
                        {resumen.solicitudes?.total_solicitudes ?? 0}
                    </strong>
                </div>

            </div>

            <div className="reporte-beneficiarios">
                <div>
                    <span>Organizaciones beneficiadas</span>
                    <strong>
                        {resumen.organizaciones_beneficiadas?.organizaciones_beneficiadas ?? 0}
                    </strong>
                </div>
                <p>
                    Cantidad de organizaciones que han recibido
                    alimentos mediante las entregas registradas.
                </p>
            </div>

            <div className="reporte-grafico-contenedor">
                <div className="reporte-grafico-header">
                    <h2>Distribución de alimentos</h2>
                    <p>
                        Cantidad total distribuida según unidad
                        de medida.
                    </p>
                </div>

                {datosGrafico.length > 0 ? (
                    <div className="reporte-grafico">
                        <ResponsiveContainer width="100%" height={320}>
                            <BarChart data={datosGrafico}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="unidad" />
                                <YAxis />
                                <Tooltip />
                                <Bar
                                    dataKey="cantidad"
                                    name="Cantidad distribuida"
                                    fill="#8b9b75"
                                    radius={[6, 6, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <p className="reporte-sin-datos">
                        Todavía no hay datos de distribución para mostrar.
                    </p>
                )}
            </div>

        </div>
    );
}

export default Reportes;
