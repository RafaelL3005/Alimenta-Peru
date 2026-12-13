
const reporteModel = require('../models/reporteModel');

const obtenerResumen = async (req, res) => {
    try {
        const resumen = await reporteModel.obtenerResumen();

        res.json({
            mensaje: 'Resumen estadístico obtenido correctamente',
            datos: resumen
        });

    } catch (error) {
        console.error('Error en reportes:', error);

        res.status(500).json({
            mensaje: 'Error al obtener las estadísticas'
        });
    }
};

module.exports = {
    obtenerResumen
};
