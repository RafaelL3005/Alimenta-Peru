
import api from './api';

// Listar solicitudes
export const listarSolicitudes = async () => {
    const respuesta = await api.get('/solicitudes');
    return respuesta.data;
};

// Obtener solicitud por ID
export const obtenerSolicitud = async (id) => {
    const respuesta = await api.get(`/solicitudes/${id}`);
    return respuesta.data;
};

// Registrar solicitud
export const registrarSolicitud = async (datos) => {
    const respuesta = await api.post('/solicitudes', datos);
    return respuesta.data;
};

// Actualizar solicitud
export const actualizarSolicitud = async (id, datos) => {
    const respuesta = await api.put(`/solicitudes/${id}`, datos);
    return respuesta.data;
};

// Eliminar solicitud
export const eliminarSolicitud = async (id) => {
    const respuesta = await api.delete(`/solicitudes/${id}`);
    return respuesta.data;
};
