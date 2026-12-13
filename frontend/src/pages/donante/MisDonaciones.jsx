
import { useEffect, useState } from 'react';

import {
    listarMisDonaciones,
    actualizarMiDonacion
} from '../../services/donantePortalService';

import './MisDonaciones.css';

function MisDonaciones() {
    const [donaciones, setDonaciones] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');

    const [donacionEditar, setDonacionEditar] = useState(null);
    const [donacionDetalle, setDonacionDetalle] = useState(null);

    const [guardando, setGuardando] = useState(false);

    const [formulario, setFormulario] = useState({
        nombre: '',
        descripcion: '',
        categoria: 'abarrotes',
        unidad: 'kg',
        fecha_vencimiento: '',
        condicion_almacenamiento: ''
    });

    // Cargar donaciones del donante autenticado
    const cargarDonaciones = async () => {
        try {
            setCargando(true);
            setError('');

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

    useEffect(() => {
        cargarDonaciones();
    }, []);

    // Abrir formulario de edición
    const abrirEdicion = (alimento) => {
        setDonacionEditar(alimento);

        setFormulario({
            nombre: alimento.nombre || '',
            descripcion: alimento.descripcion || '',
            categoria: alimento.categoria || 'abarrotes',
            unidad: alimento.unidad || 'kg',
            fecha_vencimiento: alimento.fecha_vencimiento
                ? String(alimento.fecha_vencimiento).slice(0, 10)
                : '',
            condicion_almacenamiento:
                alimento.condicion_almacenamiento || ''
        });

        setMensaje('');
        setError('');
    };

    // Cerrar edición
    const cerrarEdicion = () => {
        setDonacionEditar(null);
        setError('');
    };

    // Cambiar valores del formulario
    const manejarCambio = (e) => {
        const { name, value } = e.target;

        setFormulario((anterior) => ({
            ...anterior,
            [name]: value
        }));
    };

    // Guardar cambios de la donación
    const guardarCambios = async (e) => {
        e.preventDefault();

        if (!donacionEditar) return;

        try {
            setGuardando(true);
            setError('');
            setMensaje('');

            const datos = {
                ...formulario,
                fecha_vencimiento: formulario.fecha_vencimiento || null
            };

            const respuesta = await actualizarMiDonacion(
                donacionEditar.id,
                datos
            );

            setMensaje(
                respuesta.mensaje ||
                'Donación actualizada correctamente.'
            );

            setDonacionEditar(null);

            await cargarDonaciones();

        } catch (error) {
            console.error(error);

            setError(
                error.response?.data?.mensaje ||
                'No se pudieron guardar los cambios.'
            );
        } finally {
            setGuardando(false);
        }
    };

    return (
        <div className="mis-donaciones">

            {/* ENCABEZADO */}
            <div className="mis-donaciones-header">
                <div>
                    <h2>Mis donaciones</h2>
                    <p>
                        Consulta y administra los alimentos que has registrado.
                    </p>
                </div>

                <button
                    className="btn-actualizar-donaciones"
                    onClick={cargarDonaciones}
                    disabled={cargando}
                >
                    {cargando ? 'Actualizando...' : 'Actualizar'}
                </button>
            </div>

            {/* MENSAJES */}
            {mensaje && (
                <div className="mis-donaciones-exito">
                    {mensaje}
                </div>
            )}

            {!donacionEditar && error && (
                <div className="mis-donaciones-error">
                    {error}
                </div>
            )}

            {/* RESUMEN */}
            <div className="mis-donaciones-resumen">
                <strong>{donaciones.length}</strong>
                <span>Donaciones registradas</span>
            </div>

            {/* TABLA */}
            {cargando ? (
                <p className="mis-donaciones-mensaje">
                    Cargando tus donaciones...
                </p>
            ) : donaciones.length === 0 ? (
                <div className="mis-donaciones-vacio">
                    <h3>Aún no tienes donaciones</h3>
                    <p>
                        Cuando registres una donación, aparecerá aquí.
                    </p>
                </div>
            ) : (
                <div className="mis-donaciones-tabla-contenedor">
                    <table className="mis-donaciones-tabla">

                        <thead>
                            <tr>
                                <th>Alimento</th>
                                <th>Categoría</th>
                                <th>Cantidad</th>
                                <th>Vencimiento</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody>
                            {donaciones.map((alimento) => (
                                <tr key={alimento.id}>

                                    <td>
                                        <strong>{alimento.nombre}</strong>
                                        <small>
                                            {alimento.descripcion ||
                                                'Sin descripción'}
                                        </small>
                                    </td>

                                    <td>{alimento.categoria}</td>

                                    <td>
                                        {alimento.cantidad} {alimento.unidad}
                                    </td>

                                    <td>
                                        {alimento.fecha_vencimiento
                                            ? String(alimento.fecha_vencimiento).slice(0, 10)
                                            : 'No especificado'}
                                    </td>

                                    <td>
                                        <span className={`mis-donaciones-estado ${alimento.estado}`}>
                                            {alimento.estado}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="donacion-acciones">

                                            <button
                                                className="btn-ver-donacion"
                                                onClick={() =>
                                                    setDonacionDetalle(alimento)
                                                }
                                            >
                                                Ver detalle
                                            </button>

                                            {alimento.estado === 'disponible' && (
                                                <button
                                                    className="btn-editar-donacion"
                                                    onClick={() =>
                                                        abrirEdicion(alimento)
                                                    }
                                                >
                                                    Editar
                                                </button>
                                            )}

                                        </div>
                                    </td>

                                </tr>
                            ))}
                        </tbody>

                    </table>
                </div>
            )}

            {/* MODAL DE DETALLE */}
            {donacionDetalle && (
                <div className="donacion-modal-fondo">
                    <div className="donacion-modal">

                        <div className="donacion-modal-header">
                            <h3>Detalle de la donación</h3>

                            <button
                                type="button"
                                className="btn-cerrar-modal"
                                onClick={() => setDonacionDetalle(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="detalle-donacion-contenido">

                            <div>
                                <label>Nombre del alimento</label>
                                <p>{donacionDetalle.nombre}</p>
                            </div>

                            <div>
                                <label>Categoría</label>
                                <p>{donacionDetalle.categoria}</p>
                            </div>

                            <div>
                                <label>Cantidad actual</label>
                                <p>
                                    {donacionDetalle.cantidad}{' '}
                                    {donacionDetalle.unidad}
                                </p>
                            </div>

                            <div>
                                <label>Estado</label>
                                <p>
                                    <span className={`mis-donaciones-estado ${donacionDetalle.estado}`}>
                                        {donacionDetalle.estado}
                                    </span>
                                </p>
                            </div>

                            <div>
                                <label>Fecha de vencimiento</label>
                                <p>
                                    {donacionDetalle.fecha_vencimiento
                                        ? String(donacionDetalle.fecha_vencimiento).slice(0, 10)
                                        : 'No especificado'}
                                </p>
                            </div>

                            <div>
                                <label>Descripción</label>
                                <p>
                                    {donacionDetalle.descripcion ||
                                        'Sin descripción'}
                                </p>
                            </div>

                            <div className="detalle-donacion-completo">
                                <label>Condición de almacenamiento</label>
                                <p>
                                    {donacionDetalle.condicion_almacenamiento ||
                                        'No especificada'}
                                </p>
                            </div>

                        </div>

                    </div>
                </div>
            )}

            {/* MODAL DE EDICIÓN */}
            {donacionEditar && (
                <div className="donacion-modal-fondo">
                    <div className="donacion-modal">

                        <div className="donacion-modal-header">
                            <h3>Editar donación</h3>

                            <button
                                type="button"
                                onClick={cerrarEdicion}
                                className="btn-cerrar-modal"
                            >
                                ×
                            </button>
                        </div>

                        <p className="donacion-modal-ayuda">
                            Puedes modificar los datos descriptivos.
                            La cantidad y el estado se mantienen protegidos.
                        </p>

                        <form onSubmit={guardarCambios}>

                            <div className="donacion-modal-grid">

                                <div className="form-grupo">
                                    <label>Nombre del alimento *</label>
                                    <input
                                        name="nombre"
                                        value={formulario.nombre}
                                        onChange={manejarCambio}
                                        maxLength="150"
                                        required
                                    />
                                </div>

                                <div className="form-grupo">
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

                                <div className="form-grupo">
                                    <label>Unidad *</label>
                                    <select
                                        name="unidad"
                                        value={formulario.unidad}
                                        onChange={manejarCambio}
                                        required
                                    >
                                        <option value="kg">Kilogramos</option>
                                        <option value="g">Gramos</option>
                                        <option value="litros">Litros</option>
                                        <option value="unidades">Unidades</option>
                                        <option value="paquetes">Paquetes</option>
                                        <option value="cajas">Cajas</option>
                                    </select>
                                </div>

                                <div className="form-grupo">
                                    <label>Fecha de vencimiento</label>
                                    <input
                                        type="date"
                                        name="fecha_vencimiento"
                                        value={formulario.fecha_vencimiento}
                                        onChange={manejarCambio}
                                    />
                                </div>

                                <div className="form-grupo donacion-modal-completo">
                                    <label>Descripción</label>
                                    <textarea
                                        name="descripcion"
                                        value={formulario.descripcion}
                                        onChange={manejarCambio}
                                        maxLength="1000"
                                        rows="3"
                                    />
                                </div>

                                <div className="form-grupo donacion-modal-completo">
                                    <label>Condición de almacenamiento</label>
                                    <textarea
                                        name="condicion_almacenamiento"
                                        value={formulario.condicion_almacenamiento}
                                        onChange={manejarCambio}
                                        maxLength="150"
                                        rows="2"
                                    />
                                </div>

                            </div>

                            {error && (
                                <div className="mis-donaciones-error">
                                    {error}
                                </div>
                            )}

                            <div className="donacion-modal-acciones">

                                <button
                                    type="button"
                                    className="btn-cancelar-edicion"
                                    onClick={cerrarEdicion}
                                    disabled={guardando}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="btn-guardar-edicion"
                                    disabled={guardando}
                                >
                                    {guardando
                                        ? 'Guardando...'
                                        : 'Guardar cambios'}
                                </button>

                            </div>

                        </form>

                    </div>
                </div>
            )}

        </div>
    );
}

export default MisDonaciones;
