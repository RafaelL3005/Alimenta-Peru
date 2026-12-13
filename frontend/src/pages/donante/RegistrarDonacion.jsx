
import { useState } from 'react';
import { registrarMiDonacion } from '../../services/donantePortalService';
import './RegistrarDonacion.css';

function RegistrarDonacion() {
    const [formulario, setFormulario] = useState({
        nombre: '',
        descripcion: '',
        categoria: 'abarrotes',
        cantidad: '',
        unidad: 'kg',
        fecha_vencimiento: '',
        condicion_almacenamiento: ''
    });

    const [cargando, setCargando] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');

    const manejarCambio = (e) => {
        const { name, value } = e.target;

        setFormulario({
            ...formulario,
            [name]: value
        });
    };

    const manejarEnvio = async (e) => {
        e.preventDefault();

        setMensaje('');
        setError('');

        if (Number(formulario.cantidad) <= 0) {
            setError('La cantidad debe ser mayor que cero.');
            return;
        }

        try {
            setCargando(true);

            const respuesta = await registrarMiDonacion({
                ...formulario,
                cantidad: Number(formulario.cantidad),
                fecha_vencimiento: formulario.fecha_vencimiento || null
            });

            setMensaje(respuesta.mensaje || 'Donación registrada correctamente.');

            setFormulario({
                nombre: '',
                descripcion: '',
                categoria: 'abarrotes',
                cantidad: '',
                unidad: 'kg',
                fecha_vencimiento: '',
                condicion_almacenamiento: ''
            });

        } catch (error) {
            console.error(error);

            setError(
                error.response?.data?.mensaje ||
                'No se pudo registrar la donación.'
            );
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="registrar-donacion">
            <div className="registrar-donacion-header">
                <h2>Registrar donación</h2>
                <p>Completa los datos del alimento que deseas donar.</p>
            </div>

            <form onSubmit={manejarEnvio} className="donacion-form">

                <div className="form-grupo">
                    <label>Nombre del alimento *</label>
                    <input
                        type="text"
                        name="nombre"
                        value={formulario.nombre}
                        onChange={manejarCambio}
                        placeholder="Ej. Arroz extra"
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
                    <label>Cantidad *</label>
                    <input
                        type="number"
                        name="cantidad"
                        value={formulario.cantidad}
                        onChange={manejarCambio}
                        placeholder="Ej. 25"
                        min="0.01"
                        step="0.01"
                        required
                    />
                </div>

                <div className="form-grupo">
                    <label>Unidad de medida *</label>
                    <select
                        name="unidad"
                        value={formulario.unidad}
                        onChange={manejarCambio}
                        required
                    >
                        <option value="kg">Kilogramos (kg)</option>
                        <option value="g">Gramos (g)</option>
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
                        min={new Date().toISOString().split('T')[0]}
                    />
                </div>

                <div className="form-grupo form-grupo-completo">
                    <label>Descripción</label>
                    <textarea
                        name="descripcion"
                        value={formulario.descripcion}
                        onChange={manejarCambio}
                        placeholder="Describe brevemente el alimento..."
                        maxLength="1000"
                        rows="3"
                    />
                </div>

                <div className="form-grupo form-grupo-completo">
                    <label>Condición de almacenamiento</label>
                    <textarea
                        name="condicion_almacenamiento"
                        value={formulario.condicion_almacenamiento}
                        onChange={manejarCambio}
                        placeholder="Ej. Conservar en un lugar fresco y seco."
                        maxLength="150"
                        rows="2"
                    />
                </div>

                {mensaje && (
                    <div className="donacion-mensaje-exito">
                        {mensaje}
                    </div>
                )}

                {error && (
                    <div className="donacion-mensaje-error">
                        {error}
                    </div>
                )}

                <div className="donacion-form-acciones">
                    <button
                        type="submit"
                        disabled={cargando}
                    >
                        {cargando ? 'Registrando...' : 'Registrar donación'}
                    </button>
                </div>

            </form>
        </div>
    );
}

export default RegistrarDonacion;
