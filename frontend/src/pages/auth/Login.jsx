
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { iniciarSesion } from '../../services/authService';
import './Login.css';

function Login() {
    const navigate = useNavigate();

    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setCargando(true);

        try {
            const data = await iniciarSesion(correo, password);

            const token = data.token;
            const usuario = data.usuario || data.user;

            if (!token) {
                throw new Error('El servidor no devolvió el token.');
            }

            localStorage.setItem('token', token);

            if (usuario) {
                localStorage.setItem('usuario', JSON.stringify(usuario));
            }

            if (usuario?.rol === 'administrador') {
                navigate('/admin');
            } else if (usuario?.rol === 'donante') {
                navigate('/donante');
            } else if (usuario?.rol === 'organizacion') {
                navigate('/organizacion');
            } else {
                setError('No se pudo identificar el rol del usuario.');
            }

        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                err.message ||
                'No se pudo iniciar sesión.'
            );
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">

                <div className="login-header">
                    <h1>Alimenta Perú</h1>
                    <p>Unidos contra el desperdicio de alimentos</p>
                </div>

                <div className="login-body">
                    <h2>Bienvenido</h2>
                    <p>Ingresa a tu cuenta para continuar.</p>

                    <form onSubmit={handleSubmit}>
                        <label>Correo electrónico</label>
                        <input
                            type="email"
                            placeholder="Ingresa tu correo"
                            value={correo}
                            onChange={(e) => setCorreo(e.target.value)}
                            required
                        />

                        <label>Contraseña</label>
                        <input
                            type="password"
                            placeholder="Ingresa tu contraseña"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                        {error && (
                            <div className="login-error">
                                {error}
                            </div>
                        )}

                        <button type="submit" disabled={cargando}>
                            {cargando ? 'Ingresando...' : 'Iniciar sesión'}
                        </button>
                    </form>
                </div>

                <div className="login-footer">
                    <p>Alimenta Perú © 2026</p>
                </div>

            </div>
        </div>
    );
}

export default Login;
