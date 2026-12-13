
import api from './api';

// LISTAR ORGANIZACIONES
export const listarOrganizaciones = async () => {
    const respuesta = await api.get('/organizaciones');
    return respuesta.data;
};

// OBTENER ORGANIZACIÓN POR ID
export const obtenerOrganizacion = async (id) => {
    const respuesta = await api.get(`/organizaciones/${id}`);
    return respuesta.data;
};

// REGISTRAR ORGANIZACIÓN
export const registrarOrganizacion = async (datos) => {
    const respuesta = await api.post('/organizaciones', datos);
    return respuesta.data;
};

// ACTUALIZAR ORGANIZACIÓN
export const actualizarOrganizacion = async (id, datos) => {
    const respuesta = await api.put(`/organizaciones/${id}`, datos);
    return respuesta.data;
};

// ELIMINAR ORGANIZACIÓN
export const eliminarOrganizacion = async (id) => {
    const respuesta = await api.delete(`/organizaciones/${id}`);
    return respuesta.data;
};
