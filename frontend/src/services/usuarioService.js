
import api from './api';

export const listarUsuarios = async () => {
    const respuesta = await api.get('/usuarios');
    return respuesta.data;
};

export const obtenerUsuario = async (id) => {
    const respuesta = await api.get(`/usuarios/${id}`);
    return respuesta.data;
};

export const registrarUsuario = async (datos) => {
    const respuesta = await api.post('/usuarios', datos);
    return respuesta.data;
};

export const actualizarUsuario = async (id, datos) => {
    const respuesta = await api.put(`/usuarios/${id}`, datos);
    return respuesta.data;
};

export const eliminarUsuario = async (id) => {
    const respuesta = await api.delete(`/usuarios/${id}`);
    return respuesta.data;
};
