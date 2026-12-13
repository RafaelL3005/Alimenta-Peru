
import { useEffect, useState } from 'react';

import {
    listarAlimentos,
    registrarAlimento,
    actualizarAlimento,
    eliminarAlimento
} from '../../services/alimentoService';

import { listarDonantes } from '../../services/donanteService';

import './Alimentos.css';

const formularioInicial = {
    donante_id: '',
    nombre: '',
    descripcion: '',
    categoria: 'abarrotes',
    cantidad: '',
    unidad: 'kg',
    fecha_vencimiento: '',
    condicion_almacenamiento: ''
};

function Alimentos() {
    const [alimentos, setAlimentos] = useState([]);
    const [donantes, setDonantes] = useState([]);
    const [formulario, setFormulario] = useState(formularioInicial);
    const [busqueda, setBusqueda] = useState('');
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [alimentoEditando, setAlimentoEditando] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        try {
            setCargando(true);
            setError('');

            const [respuestaAlimentos, respuestaDonantes] =
                await Promise.all([
                    listarAlimentos(),
                    listarDonantes()
                ]);

            setAlimentos(respuestaAlimentos.alimentos || []);
            setDonantes(respuestaDonantes.donantes || []);
        } catch (error) {
            console.error(error);

            setError(
                error.response?.data?.mensaje ||
                'No se pudieron cargar los datos.'
            );
        } finally {
            setCargando(false);
        }
    };

    const abrirFormularioNuevo = () => {
        setAlimentoEditando(null);
        setFormulario(formularioInicial);
        setError('');
        setMostrarFormulario(true);
    };

    const abrirFormularioEditar = (alimento) => {
        setAlimentoEditando(alimento.id);

        setFormulario({
            donante_id: alimento.donante_id,
            nombre: alimento.nombre || '',
            descripcion: alimento.descripcion || '',
            categoria: alimento.categoria,
            cantidad: alimento.cantidad,
            unidad: alimento.unidad || '',
            fecha_vencimiento: alimento.fecha_vencimiento
                ? String(alimento.fecha_vencimiento).slice(0, 10)
                : '',
            condicion_almacenamiento:
                alimento.condicion_almacenamiento || ''
        });

        setError('');
        setMostrarFormulario(true);
    };

    const cerrarFormulario = () => {
        setMostrarFormulario(false);
        setAlimentoEditando(null);
        setFormulario(formularioInicial);
        setError('');
    };

    const manejarCambio = (e) => {
        const { name, value } = e.target;

        setFormulario({
            ...formulario,
            [name]: value
        });
    };

    const manejarEnvio = async (e) => {
        e.preventDefault();

        try {
            setGuardando(true);
            setError('');

            if (alimentoEditando) {
                // La edición no modifica cantidad ni estado.
                const datos = {
                    donante_id: Number(formulario.donante_id),
                    nombre: formulario.nombre.trim(),
                    descripcion: formulario.descripcion.trim(),
                    categoria: formulario.categoria,
                    unidad: formulario.unidad.trim(),
                    fecha_vencimiento: formulario.fecha_vencimiento || null,
                    condicion_almacenamiento:
                        formulario.condicion_almacenamiento.trim()
                };

                await actualizarAlimento(alimentoEditando, datos);

                alert('Alimento actualizado correctamente.');
            } else {
                const datos = {
                    donante_id: Number(formulario.donante_id),
                    nombre: formulario.nombre.trim(),
                    descripcion: formulario.descripcion.trim(),
                    categoria: formulario.categoria,
                    cantidad: Number(formulario.cantidad),
                    unidad: formulario.unidad.trim(),
                    fecha_vencimiento: formulario.fecha_vencimiento || null,
                    condicion_almacenamiento:
                        formulario.condicion_almacenamiento.trim()
                };

                await registrarAlimento(datos);

                alert('Alimento registrado correctamente.');
            }

            cerrarFormulario();
            await cargarDatos();
        } catch (error) {
            console.error(error);

            setError(
                error.response?.data?.mensaje ||
                'Ocurrió un error al guardar el alimento.'
            );
        } finally {
            setGuardando(false);
        }
    };

    const manejarEliminar = async (id, nombre) => {
        const confirmar = window.confirm(
            `¿Está seguro de eliminar el alimento "${nombre}"?`
        );

        if (!confirmar) return;

        try {
            await eliminarAlimento(id);

            alert('Alimento eliminado correctamente.');

            await cargarDatos();
        } catch (error) {
            console.error(error);

            alert(
                error.response?.data?.mensaje ||
                'No se pudo eliminar el alimento.'
            );
        }
    };

    const alimentosFiltrados = alimentos.filter(alimento => {
        const texto = busqueda.toLowerCase();

        return (
            alimento.nombre?.toLowerCase().includes(texto) ||
            alimento.nombre_donante?.toLowerCase().includes(texto) ||
            alimento.categoria?.toLowerCase().includes(texto) ||
            alimento.estado?.toLowerCase().includes(texto)
        );
    });

    const nombreCategoria = (categoria) => {
        const categorias = {
            abarrotes: 'Abarrotes',
            frutas: 'Frutas',
            verduras: 'Verduras',
            lacteos: 'Lácteos',
            carnes: 'Carnes',
            panaderia: 'Panadería',
            otros: 'Otros'
        };

        return categorias[categoria] || categoria;
    };

    const nombreEstado = (estado) => {
        const estados = {
            disponible: 'Disponible',
            reservado: 'Reservado',
            entregado: 'Entregado',
            vencido: 'Vencido'
        };

        return estados[estado] || estado;
    };

    return (
        <div className="alimentos-page">

            <div className="alimentos-heading">
                <div>
                    <h2>Gestión de alimentos</h2>
                    <p>
                        Administra los alimentos donados y consulta su disponibilidad.
                    </p>
                </div>

                <button
                    className="alimentos-btn-primary"
                    onClick={abrirFormularioNuevo}
                >
                    + Registrar alimento
                </button>
            </div>

            <div className="alimentos-summary">
                <div className="alimentos-summary-card">
                    <span>Total de alimentos</span>
                    <strong>{alimentos.length}</strong>
                </div>

                <div className="alimentos-summary-card">
                    <span>Disponibles</span>
                    <strong>
                        {alimentos.filter(a => a.estado === 'disponible').length}
                    </strong>
                </div>

                <div className="alimentos-summary-card">
                    <span>Reservados</span>
                    <strong>
                        {alimentos.filter(a => a.estado === 'reservado').length}
                    </strong>
                </div>

                <div className="alimentos-summary-card">
                    <span>Entregados</span>
                    <strong>
                        {alimentos.filter(a => a.estado === 'entregado').length}
                    </strong>
                </div>
            </div>

            <div className="alimentos-toolbar">
                <input
                    type="text"
                    placeholder="Buscar por alimento, donante, categoría o estado..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />
            </div>

            {error && !mostrarFormulario && (
                <div className="alimentos-error">{error}</div>
            )}

            <div className="alimentos-table-container">
                {cargando ? (
                    <p className="alimentos-message">
                        Cargando alimentos...
                    </p>
                ) : alimentosFiltrados.length === 0 ? (
                    <p className="alimentos-message">
                        No se encontraron alimentos.
                    </p>
                ) : (
                    <table className="alimentos-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Alimento</th>
                                <th>Donante</th>
                                <th>Categoría</th>
                                <th>Cantidad</th>
                                <th>Vencimiento</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody>
                            {alimentosFiltrados.map(alimento => (
                                <tr key={alimento.id}>
                                    <td>{alimento.id}</td>

                                    <td>
                                        <strong>{alimento.nombre}</strong>
                                        <small>
                                            {alimento.descripcion || 'Sin descripción'}
                                        </small>
                                    </td>

                                    <td>{alimento.nombre_donante}</td>

                                    <td>{nombreCategoria(alimento.categoria)}</td>

                                    <td>
                                        {Number(alimento.cantidad)} {alimento.unidad}
                                    </td>

                                    <td>
                                        {alimento.fecha_vencimiento
                                            ? String(alimento.fecha_vencimiento).slice(0, 10)
                                            : 'No indicada'}
                                    </td>

                                    <td>
                                        <span className={`alimentos-status ${alimento.estado}`}>
                                            {nombreEstado(alimento.estado)}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="alimentos-actions">
                                            <button
                                                className="alimentos-btn-edit"
                                                onClick={() => abrirFormularioEditar(alimento)}
                                            >
                                                Editar
                                            </button>

                                            <button
                                                className="alimentos-btn-delete"
                                                onClick={() =>
                                                    manejarEliminar(
                                                        alimento.id,
                                                        alimento.nombre
                                                    )
                                                }
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {mostrarFormulario && (
                <div className="alimentos-modal-overlay">
                    <div className="alimentos-modal">

                        <div className="alimentos-modal-header">
                            <div>
                                <h3>
                                    {alimentoEditando
                                        ? 'Editar alimento'
                                        : 'Registrar alimento'}
                                </h3>

                                <p>
                                    {alimentoEditando
                                        ? 'Modifica los datos generales del alimento.'
                                        : 'Completa los datos del alimento donado.'}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="alimentos-close"
                                onClick={cerrarFormulario}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={manejarEnvio}>

                            <div className="alimentos-field">
                                <label>Donante *</label>

                                <select
                                    name="donante_id"
                                    value={formulario.donante_id}
                                    onChange={manejarCambio}
                                    required
                                >
                                    <option value="">
                                        Seleccionar donante
                                    </option>

                                    {donantes.map(donante => (
                                        <option
                                            key={donante.id}
                                            value={donante.id}
                                        >
                                            {donante.nombre} - {donante.correo}
                                        </option>
                                    ))}
                                </select>

                                {donantes.length === 0 && (
                                    <small>
                                        No hay donantes registrados.
                                    </small>
                                )}
                            </div>

                            <div className="alimentos-field">
                                <label>Nombre del alimento *</label>

                                <input
                                    type="text"
                                    name="nombre"
                                    value={formulario.nombre}
                                    onChange={manejarCambio}
                                    maxLength="120"
                                    required
                                />
                            </div>

                            <div className="alimentos-field">
                                <label>Descripción</label>

                                <textarea
                                    name="descripcion"
                                    value={formulario.descripcion}
                                    onChange={manejarCambio}
                                    maxLength="1000"
                                    rows="3"
                                />
                            </div>

                            <div className="alimentos-field">
                                <label>Categoría *</label>

                                <select
                                    name="categoria"
                                    value={formulario.categoria}
                                    onChange={manejarCambio}
                                    required
                                >
                                    <option value="abarrotes">Abarrotes</option>
                                    <option value="frutas">Frutas</option>
                                    <option value="verduras">Verduras</option>
                                    <option value="lacteos">Lácteos</option>
                                    <option value="carnes">Carnes</option>
                                    <option value="panaderia">Panadería</option>
                                    <option value="otros">Otros</option>
                                </select>
                            </div>

                            {!alimentoEditando && (
                                <div className="alimentos-form-grid">
                                    <div className="alimentos-field">
                                        <label>Cantidad *</label>

                                        <input
                                            type="number"
                                            name="cantidad"
                                            value={formulario.cantidad}
                                            onChange={manejarCambio}
                                            min="0.01"
                                            step="0.01"
                                            required
                                        />
                                    </div>

                                    <div className="alimentos-field">
                                        <label>Unidad *</label>

                                        <input
                                            type="text"
                                            name="unidad"
                                            value={formulario.unidad}
                                            onChange={manejarCambio}
                                            maxLength="30"
                                            required
                                        />
                                    </div>
                                </div>
                            )}

                            {alimentoEditando && (
                                <div className="alimentos-inventory-notice">
                                    <strong>Inventario protegido</strong>
                                    <p>
                                        Cantidad actual: {formulario.cantidad} {formulario.unidad}.
                                        La cantidad y el estado se actualizan mediante
                                        el proceso de entregas.
                                    </p>

                                    <div className="alimentos-field">
                                        <label>Unidad *</label>
                                        <input
                                            type="text"
                                            name="unidad"
                                            value={formulario.unidad}
                                            onChange={manejarCambio}
                                            maxLength="30"
                                            required
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="alimentos-field">
                                <label>Fecha de vencimiento</label>

                                <input
                                    type="date"
                                    name="fecha_vencimiento"
                                    value={formulario.fecha_vencimiento}
                                    onChange={manejarCambio}
                                />
                            </div>

                            <div className="alimentos-field">
                                <label>Condición de almacenamiento</label>

                                <input
                                    type="text"
                                    name="condicion_almacenamiento"
                                    value={formulario.condicion_almacenamiento}
                                    onChange={manejarCambio}
                                    maxLength="150"
                                    placeholder="Ej. Lugar fresco y seco"
                                />
                            </div>

                            {error && (
                                <div className="alimentos-error">
                                    {error}
                                </div>
                            )}

                            <div className="alimentos-modal-actions">
                                <button
                                    type="button"
                                    className="alimentos-btn-cancel"
                                    onClick={cerrarFormulario}
                                    disabled={guardando}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="alimentos-btn-primary"
                                    disabled={guardando || donantes.length === 0}
                                >
                                    {guardando
                                        ? 'Guardando...'
                                        : alimentoEditando
                                            ? 'Guardar cambios'
                                            : 'Registrar alimento'}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Alimentos;
