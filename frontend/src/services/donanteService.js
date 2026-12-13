
import api from './api';

export const listarDonantes = async () => {
    const respuesta = await api.get('/donantes');
    return respuesta.data;
};

export const obtenerDonante = async (id) => {
    const respuesta = await api.get(`/donantes/${id}`);
    return respuesta.data;
};

export const registrarDonante = async (datos) => {
    const respuesta = await api.post('/donantes', datos);
    return respuesta.data;
};

export const actualizarDonante = async (id, datos) => {
    const respuesta = await api.put(`/donantes/${id}`, datos);
    return respuesta.data;
};

export const eliminarDonante = async (id) => {
    const respuesta = await api.delete(`/donantes/${id}`);
    return respuesta.data;
};
