
import api from './api';

// Obtener perfil del donante
export const obtenerPerfilDonante = async () => {
    const respuesta = await api.get('/donante/perfil');
    return respuesta.data;
};


export const listarMiHistorial = async () => {
    const respuesta = await api.get('/donante/historial');
    return respuesta.data;
};



// Listar las donaciones del donante
export const listarMisDonaciones = async () => {
    const respuesta = await api.get('/donante/donaciones');
    return respuesta.data;
};

// Registrar una nueva donación
export const registrarMiDonacion = async (datos) => {
    const respuesta = await api.post('/donante/donaciones', datos);
    return respuesta.data;
};

// Actualizar una donación propia
export const actualizarMiDonacion = async (id, datos) => {
    const respuesta = await api.put(`/donante/donaciones/${id}`, datos);
    return respuesta.data;
};
