
import { useEffect, useState } from 'react';
import {
    listarEntregas,
    registrarEntrega
} from '../../services/entregaService';
import { listarSolicitudes } from '../../services/solicitudService';
import './Entregas.css';

function Entregas() {
    const [entregas, setEntregas] = useState([]);
    const [solicitudes, setSolicitudes] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [mostrarModal, setMostrarModal] = useState(false);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');

    const [formulario, setFormulario] = useState({
        solicitud_id: '',
        cantidad_entregada: '',
        observacion: ''
    });

    const cargarDatos = async () => {
        try {
            setCargando(true);
            setError('');

            const [respuestaEntregas, respuestaSolicitudes] =
                await Promise.all([
                    listarEntregas(),
                    listarSolicitudes()
                ]);

            setEntregas(respuestaEntregas.entregas || []);
            setSolicitudes(respuestaSolicitudes.solicitudes || []);
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.mensaje ||
                'No se pudieron cargar los datos.'
            );
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarDatos();
    }, []);

    const solicitudesAprobadas = solicitudes.filter(
        solicitud => solicitud.estado === 'aprobada' &&
        Number(solicitud.cantidad_solicitada) >
        Number(solicitud.cantidad_entregada || 0)
    );

    const solicitudSeleccionada = solicitudesAprobadas.find(
        solicitud => String(solicitud.id) === formulario.solicitud_id
    );

    const cantidadPendiente = solicitudSeleccionada
        ? Number(solicitudSeleccionada.cantidad_solicitada) -
          Number(solicitudSeleccionada.cantidad_entregada || 0)
        : 0;

    const abrirModal = () => {
        setFormulario({
            solicitud_id: '',
            cantidad_entregada: '',
            observacion: ''
        });
        setMensaje('');
        setError('');
        setMostrarModal(true);
    };

    const cerrarModal = () => {
        if (guardando) return;
        setMostrarModal(false);
    };

    const manejarCambio = (e) => {
        const { name, value } = e.target;

        setFormulario(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const guardarEntrega = async (e) => {
        e.preventDefault();

        if (!formulario.solicitud_id) {
            setError('Selecciona una solicitud aprobada.');
            return;
        }

        const cantidad = Number(formulario.cantidad_entregada);

        if (!Number.isFinite(cantidad) || cantidad <= 0) {
            setError('Ingresa una cantidad válida.');
            return;
        }

        if (cantidad > cantidadPendiente) {
            setError(
                `La cantidad no puede superar los ${cantidadPendiente} pendientes.`
            );
            return;
        }

        try {
            setGuardando(true);
            setError('');

            const respuesta = await registrarEntrega({
                solicitud_id: Number(formulario.solicitud_id),
                cantidad_entregada: cantidad,
                observacion: formulario.observacion.trim()
            });

            setMensaje(respuesta.mensaje || 'Entrega registrada correctamente.');
            setMostrarModal(false);

            await cargarDatos();
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.mensaje ||
                'No se pudo registrar la entrega.'
            );
        } finally {
            setGuardando(false);
        }
    };

    const entregasFiltradas = entregas.filter(entrega => {
        const texto = busqueda.toLowerCase();

        return (
            String(entrega.id).includes(texto) ||
            String(entrega.solicitud_id).includes(texto) ||
            (entrega.nombre_organizacion || '').toLowerCase().includes(texto) ||
            (entrega.nombre_alimento || '').toLowerCase().includes(texto)
        );
    });

    const formatearFecha = (fecha) => {
        if (!fecha) return '-';

        return new Date(fecha).toLocaleDateString('es-PE');
    };

    return (
        <div className="entregas-page">
            <div className="entregas-header">
                <div>
                    <h1>Entregas</h1>
                    <p>Registra y consulta la distribución de alimentos.</p>
                </div>

                <button
                    className="btn-nueva-entrega"
                    onClick={abrirModal}
                    disabled={solicitudesAprobadas.length === 0}
                    title={
                        solicitudesAprobadas.length === 0
                            ? 'No hay solicitudes aprobadas pendientes de entrega'
                            : 'Registrar una entrega'
                    }
                >
                    + Registrar entrega
                </button>
            </div>

            <div className="entregas-resumen">
                <div className="entrega-card">
                    <span>Total de entregas</span>
                    <strong>{entregas.length}</strong>
                </div>

                <div className="entrega-card">
                    <span>Solicitudes por entregar</span>
                    <strong>{solicitudesAprobadas.length}</strong>
                </div>

                <div className="entrega-card">
                    <span>Cantidad distribuida</span>
                    <strong>
                        {entregas.reduce(
                            (total, entrega) =>
                                total + Number(entrega.cantidad_entregada || 0),
                            0
                        ).toLocaleString('es-PE')}
                    </strong>
                </div>
            </div>

            {mensaje && (
                <div className="entrega-mensaje">
                    {mensaje}
                </div>
            )}

            {error && !mostrarModal && (
                <div className="entrega-error">
                    {error}
                </div>
            )}

            <div className="entregas-filtros">
                <input
                    type="text"
                    placeholder="Buscar por organización, alimento, solicitud o ID..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />
            </div>

            <div className="entregas-tabla-contenedor">
                <table className="entregas-tabla">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Solicitud</th>
                            <th>Organización</th>
                            <th>Alimento</th>
                            <th>Cantidad</th>
                            <th>Registrado por</th>
                            <th>Fecha</th>
                        </tr>
                    </thead>

                    <tbody>
                        {cargando ? (
                            <tr>
                                <td colSpan="7" className="tabla-vacia">
                                    Cargando entregas...
                                </td>
                            </tr>
                        ) : entregasFiltradas.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="tabla-vacia">
                                    No se encontraron entregas.
                                </td>
                            </tr>
                        ) : (
                            entregasFiltradas.map(entrega => (
                                <tr key={entrega.id}>
                                    <td>#{entrega.id}</td>
                                    <td>#{entrega.solicitud_id}</td>
                                    <td>{entrega.nombre_organizacion}</td>
                                    <td>{entrega.nombre_alimento}</td>
                                    <td>
                                        {entrega.cantidad_entregada} {entrega.unidad}
                                    </td>
                                    <td>{entrega.registrado_por}</td>
                                    <td>{formatearFecha(entrega.fecha_entrega)}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {mostrarModal && (
                <div className="entrega-modal-fondo">
                    <div className="entrega-modal">
                        <div className="entrega-modal-header">
                            <div>
                                <h2>Registrar entrega</h2>
                                <p>Registra la cantidad de alimentos distribuida.</p>
                            </div>

                            <button
                                type="button"
                                className="btn-cerrar-modal"
                                onClick={cerrarModal}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={guardarEntrega}>
                            <label htmlFor="solicitud_id">
                                Solicitud aprobada
                            </label>

                            <select
                                id="solicitud_id"
                                name="solicitud_id"
                                value={formulario.solicitud_id}
                                onChange={manejarCambio}
                                required
                            >
                                <option value="">Seleccionar solicitud</option>

                                {solicitudesAprobadas.map(solicitud => (
                                    <option
                                        key={solicitud.id}
                                        value={solicitud.id}
                                    >
                                        Solicitud #{solicitud.id} - {solicitud.nombre_organizacion} - {solicitud.nombre_alimento}
                                    </option>
                                ))}
                            </select>

                            {solicitudSeleccionada && (
                                <div className="entrega-info-pendiente">
                                    <span>Cantidad pendiente de entrega</span>
                                    <strong>
                                        {cantidadPendiente} {solicitudSeleccionada.unidad}
                                    </strong>
                                </div>
                            )}

                            <label htmlFor="cantidad_entregada">
                                Cantidad entregada
                            </label>

                            <input
                                id="cantidad_entregada"
                                name="cantidad_entregada"
                                type="number"
                                min="0.01"
                                step="0.01"
                                max={cantidadPendiente || undefined}
                                value={formulario.cantidad_entregada}
                                onChange={manejarCambio}
                                placeholder="Ej. 5"
                                required
                            />

                            <label htmlFor="observacion">
                                Observación
                            </label>

                            <textarea
                                id="observacion"
                                name="observacion"
                                value={formulario.observacion}
                                onChange={manejarCambio}
                                placeholder="Detalles de la entrega..."
                                maxLength="1000"
                                rows="3"
                            />

                            {error && (
                                <div className="entrega-error">
                                    {error}
                                </div>
                            )}

                            <div className="entrega-modal-acciones">
                                <button
                                    type="button"
                                    className="btn-cancelar-entrega"
                                    onClick={cerrarModal}
                                    disabled={guardando}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="btn-guardar-entrega"
                                    disabled={guardando || !solicitudSeleccionada}
                                >
                                    {guardando ? 'Guardando...' : 'Registrar entrega'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Entregas;
