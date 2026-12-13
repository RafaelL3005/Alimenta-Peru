
import { useNavigate } from 'react-router-dom';
import { cerrarSesion } from '../services/authService';

function LogoutButton() {
    const navigate = useNavigate();

    const handleLogout = () => {
        cerrarSesion();
        navigate('/login', { replace: true });
    };

    return (
        <button onClick={handleLogout}>
            Cerrar sesión
        </button>
    );
}

export default LogoutButton;
