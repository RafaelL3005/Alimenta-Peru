
import api from './api';

// LISTAR ALIMENTOS
export const listarAlimentos = async () => {
    const respuesta = await api.get('/alimentos');
    return respuesta.data;
};

// OBTENER ALIMENTO POR ID
export const obtenerAlimento = async (id) => {
    const respuesta = await api.get(`/alimentos/${id}`);
    return respuesta.data;
};

// REGISTRAR ALIMENTO
export const registrarAlimento = async (datos) => {
    const respuesta = await api.post('/alimentos', datos);
    return respuesta.data;
};

// ACTUALIZAR INFORMACIÓN DEL ALIMENTO
export const actualizarAlimento = async (id, datos) => {
    const respuesta = await api.put(`/alimentos/${id}`, datos);
    return respuesta.data;
};

// ELIMINAR ALIMENTO
export const eliminarAlimento = async (id) => {
    const respuesta = await api.delete(`/alimentos/${id}`);
    return respuesta.data;
};
