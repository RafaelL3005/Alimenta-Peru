
const solicitudModel = require('../models/solicitudModel');
const organizacionModel = require('../models/organizacionModel');
const alimentoModel = require('../models/alimentoModel');

const listar = async (req, res) => {
    try {
        const solicitudes = await solicitudModel.listar();
        res.json(solicitudes);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al listar las solicitudes'
        });
    }
};

const obtener = async (req, res) => {
    try {
        const { id } = req.params;
        const solicitud = await solicitudModel.buscarPorId(id);

        if (!solicitud) {
            return res.status(404).json({
                mensaje: 'Solicitud no encontrada'
            });
        }

        res.json(solicitud);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al obtener la solicitud'
        });
    }
};

const registrar = async (req, res) => {
    try {
        const {
            organizacion_id,
            alimento_id,
            cantidad_solicitada,
            observacion
        } = req.body;

        if (!organizacion_id || !alimento_id ||
            cantidad_solicitada === undefined ||
            cantidad_solicitada === null) {
            return res.status(400).json({
                mensaje: 'Completa los campos obligatorios'
            });
        }

        if (!Number.isFinite(Number(cantidad_solicitada)) ||
            Number(cantidad_solicitada) <= 0) {
            return res.status(400).json({
                mensaje: 'La cantidad solicitada debe ser mayor que cero'
            });
        }

        const organizacion =
            await organizacionModel.buscarPorId(organizacion_id);

        if (!organizacion) {
            return res.status(404).json({
                mensaje: 'Organización no encontrada'
            });
        }

        const alimento = await alimentoModel.buscarPorId(alimento_id);

        if (!alimento) {
            return res.status(404).json({
                mensaje: 'Alimento no encontrado'
            });
        }

        if (alimento.estado !== 'disponible') {
            return res.status(400).json({
                mensaje: 'El alimento no está disponible'
            });
        }

        if (Number(cantidad_solicitada) > Number(alimento.cantidad)) {
            return res.status(400).json({
                mensaje: 'La cantidad solicitada supera la cantidad disponible'
            });
        }

        const id = await solicitudModel.registrar(
            organizacion_id,
            alimento_id,
            cantidad_solicitada,
            observacion
        );

        res.status(201).json({
            mensaje: 'Solicitud registrada correctamente',
            id
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al registrar la solicitud'
        });
    }
};

const actualizar = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            cantidad_solicitada,
            observacion,
            estado
        } = req.body;

        const estadosPermitidos = [
            'pendiente',
            'aprobada',
            'rechazada',
            'entregada',
            'cancelada'
        ];

        if (
            cantidad_solicitada === undefined ||
            cantidad_solicitada === null ||
            !Number.isFinite(Number(cantidad_solicitada)) ||
            Number(cantidad_solicitada) <= 0 ||
            !estadosPermitidos.includes(estado)
        ) {
            return res.status(400).json({
                mensaje: 'Verifica la cantidad y el estado de la solicitud'
            });
        }

        const solicitud = await solicitudModel.buscarPorId(id);

        if (!solicitud) {
            return res.status(404).json({
                mensaje: 'Solicitud no encontrada'
            });
        }

        if (estado === 'aprobada') {
            const alimento = await alimentoModel.buscarPorId(
                solicitud.alimento_id
            );

            if (
                !alimento ||
                alimento.estado !== 'disponible' ||
                Number(cantidad_solicitada) > Number(alimento.cantidad)
            ) {
                return res.status(400).json({
                    mensaje: 'No hay cantidad suficiente del alimento disponible'
                });
            }
        }

        await solicitudModel.actualizar(
            id,
            cantidad_solicitada,
            observacion,
            estado
        );

        res.json({
            mensaje: 'Solicitud actualizada correctamente'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al actualizar la solicitud'
        });
    }
};

const eliminar = async (req, res) => {
    try {
        const { id } = req.params;

        const solicitud = await solicitudModel.buscarPorId(id);

        if (!solicitud) {
            return res.status(404).json({
                mensaje: 'Solicitud no encontrada'
            });
        }

        await solicitudModel.eliminar(id);

        res.json({
            mensaje: 'Solicitud eliminada correctamente'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al eliminar la solicitud'
        });
    }
};

module.exports = {
    listar,
    obtener,
    registrar,
    actualizar,
    eliminar
};
