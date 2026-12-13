
import api from './api';

export const iniciarSesion = async (correo, password) => {
    const respuesta = await api.post('/auth/login', {
        correo,
        password
    });

    return respuesta.data;
};

export const obtenerPerfil = async () => {
    const respuesta = await api.get('/auth/perfil');

    return respuesta.data;
};

export const cerrarSesion = () => {
    localStorage.removeItem('token');
};
