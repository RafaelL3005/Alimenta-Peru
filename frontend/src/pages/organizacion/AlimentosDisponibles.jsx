
import { useEffect, useState } from 'react';
import { listarAlimentos } from '../../services/alimentoService';
import { registrarSolicitud } from '../../services/solicitudService';

function AlimentosDisponibles() {
    const [alimentos, setAlimentos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [cantidades, setCantidades] = useState({});
    const [observaciones, setObservaciones] = useState({});
    const [enviando, setEnviando] = useState(null);

    const cargarAlimentos = async () => {
        try {
            setCargando(true);
            setError('');

            const respuesta = await listarAlimentos();
            setAlimentos(respuesta.alimentos || []);
        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'No se pudieron cargar los alimentos.'
            );
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarAlimentos();
    }, []);

    const solicitarAlimento = async (alimento) => {
        const cantidad = Number(cantidades[alimento.id]);

        setMensaje('');
        setError('');

        if (!cantidad || cantidad <= 0) {
            setError('Ingresa una cantidad válida.');
            return;
        }

        if (cantidad > Number(alimento.cantidad)) {
            setError('La cantidad solicitada supera la cantidad disponible.');
            return;
        }

        try {
            setEnviando(alimento.id);

            await registrarSolicitud({
                alimento_id: alimento.id,
                cantidad_solicitada: cantidad,
                observacion: observaciones[alimento.id] || ''
            });

            setMensaje(`Solicitud de ${alimento.nombre} registrada correctamente.`);
            setCantidades(prev => ({ ...prev, [alimento.id]: '' }));
            setObservaciones(prev => ({ ...prev, [alimento.id]: '' }));

            await cargarAlimentos();
        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'No se pudo registrar la solicitud.'
            );
        } finally {
            setEnviando(null);
        }
    };

    if (cargando) {
        return <p>Cargando alimentos disponibles...</p>;
    }

    return (
        <div className="container-fluid py-4">
            <div className="mb-4">
                <h2>Alimentos disponibles</h2>
                <p className="text-muted">
                    Consulta los alimentos donados y solicita la cantidad que necesita tu organización.
                </p>
            </div>

            {mensaje && (
                <div className="alert alert-success">
                    {mensaje}
                </div>
            )}

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {alimentos.length === 0 ? (
                <div className="alert alert-info">
                    Actualmente no hay alimentos disponibles.
                </div>
            ) : (
                <div className="row g-4">
                    {alimentos.map(alimento => (
                        <div className="col-12 col-md-6 col-xl-4" key={alimento.id}>
                            <div className="card h-100 shadow-sm">
                                <div className="card-body">
                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                        <span className="badge bg-success">
                                            Disponible
                                        </span>
                                        <small className="text-muted">
                                            #{alimento.id}
                                        </small>
                                    </div>

                                    <h5 className="card-title">
                                        {alimento.nombre}
                                    </h5>

                                    <p className="text-muted small">
                                        {alimento.descripcion || 'Sin descripción.'}
                                    </p>

                                    <p className="mb-1">
                                        <strong>Categoría:</strong> {alimento.categoria}
                                    </p>

                                    <p className="mb-1">
                                        <strong>Cantidad disponible:</strong>{' '}
                                        {alimento.cantidad} {alimento.unidad}
                                    </p>

                                    <p className="mb-1">
                                        <strong>Donante:</strong> {alimento.nombre_donante}
                                    </p>

                                    <p className="mb-1">
                                        <strong>Vencimiento:</strong>{' '}
                                        {alimento.fecha_vencimiento
                                            ? new Date(alimento.fecha_vencimiento).toLocaleDateString('es-PE')
                                            : 'No especificado'}
                                    </p>

                                    <p className="small text-muted">
                                        <strong>Almacenamiento:</strong>{' '}
                                        {alimento.condicion_almacenamiento || 'No especificado'}
                                    </p>

                                    <hr />

                                    <label className="form-label">
                                        Cantidad que necesitas
                                    </label>

                                    <div className="input-group mb-3">
                                        <input
                                            type="number"
                                            className="form-control"
                                            min="0.01"
                                            max={Number(alimento.cantidad)}
                                            step="0.01"
                                            value={cantidades[alimento.id] || ''}
                                            onChange={e =>
                                                setCantidades(prev => ({
                                                    ...prev,
                                                    [alimento.id]: e.target.value
                                                }))
                                            }
                                            placeholder="Ej. 10"
                                        />
                                        <span className="input-group-text">
                                            {alimento.unidad}
                                        </span>
                                    </div>

                                    <label className="form-label">
                                        Observación (opcional)
                                    </label>

                                    <textarea
                                        className="form-control mb-3"
                                        rows="2"
                                        value={observaciones[alimento.id] || ''}
                                        onChange={e =>
                                            setObservaciones(prev => ({
                                                ...prev,
                                                [alimento.id]: e.target.value
                                            }))
                                        }
                                        placeholder="Indica algún detalle de tu solicitud..."
                                    />

                                    <button
                                        className="btn btn-success w-100"
                                        onClick={() => solicitarAlimento(alimento)}
                                        disabled={enviando !== null}
                                    >
                                        {enviando === alimento.id
                                            ? 'Enviando solicitud...'
                                            : 'Solicitar alimento'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default AlimentosDisponibles;
