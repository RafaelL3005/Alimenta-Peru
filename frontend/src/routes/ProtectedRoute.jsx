
import { Navigate, Outlet } from 'react-router-dom';

function ProtectedRoute({ rolesPermitidos }) {
    const token = localStorage.getItem('token');
    const usuarioGuardado = localStorage.getItem('usuario');

    // Si no existe una sesión, regresar al login.
    if (!token || !usuarioGuardado) {
        return <Navigate to="/login" replace />;
    }

    let usuario;

    try {
        usuario = JSON.parse(usuarioGuardado);
    } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        return <Navigate to="/login" replace />;
    }

    // Verificar que el rol tenga permiso para ingresar.
    if (!rolesPermitidos.includes(usuario.rol)) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;
