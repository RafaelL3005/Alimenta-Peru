
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children, roles = [] }) {
    const token = localStorage.getItem('token');

    let usuario = null;

    try {
        const usuarioGuardado = localStorage.getItem('usuario');
        usuario = usuarioGuardado
            ? JSON.parse(usuarioGuardado)
            : null;
    } catch (error) {
        console.error('Error al leer el usuario:', error);
        localStorage.removeItem('usuario');
    }

    if (!token || !usuario) {
        return <Navigate to="/login" replace />;
    }

    if (!usuario.rol || !roles.includes(usuario.rol)) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default ProtectedRoute;
