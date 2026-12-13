
import { useEffect, useState } from 'react';
import { obtenerPerfilDonante } from '../../services/donantePortalService';
import './PerfilDonante.css';

function PerfilDonante() {
    const [donante, setDonante] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const cargarPerfil = async () => {
            try {
                const respuesta = await obtenerPerfilDonante();
                setDonante(respuesta.donante);
            } catch (error) {
                console.error(error);
                setError(
                    error.response?.data?.mensaje ||
                    'No se pudo cargar tu perfil.'
                );
            } finally {
                setCargando(false);
            }
        };

        cargarPerfil();
    }, []);

    if (cargando) {
        return <p>Cargando información del perfil...</p>;
    }

    if (error) {
        return <div className="perfil-donante-error">{error}</div>;
    }

    if (!donante) {
        return <p>No se encontró información del donante.</p>;
    }

    return (
        <div className="perfil-donante">
            <div className="perfil-donante-header">
                <h2>Mi perfil</h2>
                <p>Consulta la información de tu cuenta de donante.</p>
            </div>

            <div className="perfil-donante-card">
                <div className="perfil-donante-avatar">
                    {donante.nombre?.charAt(0)?.toUpperCase() || 'D'}
                </div>

                <div className="perfil-donante-info">
                    <h3>{donante.nombre}</h3>
                    <span>Donante de Alimenta Perú</span>
                </div>

                <div className="perfil-donante-datos">
                    <div>
                        <label>Nombre completo</label>
                        <p>{donante.nombre || 'No registrado'}</p>
                    </div>

                    <div>
                        <label>Correo electrónico</label>
                        <p>{donante.correo || 'No registrado'}</p>
                    </div>

                    <div>
                        <label>Tipo de donante</label>
                        <p>{donante.tipo_donante || 'No registrado'}</p>
                    </div>

                    <div>
                        <label>Documento</label>
                        <p>{donante.documento || 'No registrado'}</p>
                    </div>

                    <div>
                        <label>Teléfono</label>
                        <p>{donante.telefono || 'No registrado'}</p>
                    </div>

                    <div>
                        <label>Dirección</label>
                        <p>{donante.direccion || 'No registrada'}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PerfilDonante;
