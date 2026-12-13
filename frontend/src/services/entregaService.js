
import api from './api';

// Listar entregas
export const listarEntregas = async () => {
    const respuesta = await api.get('/entregas');
    return respuesta.data;
};

// Obtener entrega por ID
export const obtenerEntrega = async (id) => {
    const respuesta = await api.get(`/entregas/${id}`);
    return respuesta.data;
};

// Registrar entrega
export const registrarEntrega = async (datos) => {
    const respuesta = await api.post('/entregas', datos);
    return respuesta.data;
};
