
import api from './api';

export const obtenerResumen = async () => {
    const respuesta = await api.get('/reportes/resumen');

    return respuesta.data.datos;
};
