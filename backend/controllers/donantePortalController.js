
const Alimento = require('../models/alimentoModel');
const Entrega = require('../models/entregaModel');

// OBTENER PERFIL DEL DONANTE AUTENTICADO
const obtenerPerfil = async (req, res) => {
    try {
        const usuarioId = req.usuario.id;
        const donante = await Alimento.buscarDonantePorUsuario(usuarioId);

        if (!donante) {
            return res.status(404).json({
                mensaje: 'No se encontró el perfil de donante'
            });
        }

        return res.json({ donante });

    } catch (error) {
        console.error('Error al obtener perfil:', error);
        return res.status(500).json({
            mensaje: 'Error al obtener el perfil del donante'
        });
    }
};

// LISTAR MIS DONACIONES
const listarMisDonaciones = async (req, res) => {
    try {
        const usuarioId = req.usuario.id;
        const donante = await Alimento.buscarDonantePorUsuario(usuarioId);

        if (!donante) {
            return res.status(404).json({
                mensaje: 'No se encontró el perfil de donante'
            });
        }

        const alimentos = await Alimento.listarPorDonante(usuarioId);

        return res.json({
            total: alimentos.length,
            alimentos
        });

    } catch (error) {
        console.error('Error al listar donaciones:', error);
        return res.status(500).json({
            mensaje: 'Error al obtener tus donaciones'
        });
    }
};

// REGISTRAR UNA DONACIÓN
const registrarDonacion = async (req, res) => {
    try {
        const {
            nombre,
            descripcion,
            categoria,
            cantidad,
            unidad,
            fecha_vencimiento,
            condicion_almacenamiento
        } = req.body;

        const usuarioId = req.usuario.id;
        const donante = await Alimento.buscarDonantePorUsuario(usuarioId);

        if (!donante) {
            return res.status(404).json({
                mensaje: 'No se encontró tu perfil de donante'
            });
        }

        const categoriasPermitidas = [
            'abarrotes',
            'frutas',
            'verduras',
            'lacteos',
            'carnes',
            'panaderia',
            'otros'
        ];

        if (
            typeof nombre !== 'string' ||
            !nombre.trim() ||
            nombre.trim().length > 120
        ) {
            return res.status(400).json({
                mensaje: 'Ingresa un nombre de alimento válido'
            });
        }

        if (!categoriasPermitidas.includes(categoria)) {
            return res.status(400).json({
                mensaje: 'La categoría seleccionada no es válida'
            });
        }

        if (
            cantidad === undefined ||
            cantidad === null ||
            cantidad === '' ||
            !Number.isFinite(Number(cantidad)) ||
            Number(cantidad) <= 0
        ) {
            return res.status(400).json({
                mensaje: 'La cantidad debe ser mayor que cero'
            });
        }

        if (
            typeof unidad !== 'string' ||
            !unidad.trim() ||
            unidad.trim().length > 30
        ) {
            return res.status(400).json({
                mensaje: 'Ingresa una unidad válida'
            });
        }

        if (
            descripcion !== undefined &&
            descripcion !== null &&
            (typeof descripcion !== 'string' || descripcion.length > 1000)
        ) {
            return res.status(400).json({
                mensaje: 'La descripción no puede superar los 1000 caracteres'
            });
        }

        if (
            condicion_almacenamiento !== undefined &&
            condicion_almacenamiento !== null &&
            (
                typeof condicion_almacenamiento !== 'string' ||
                condicion_almacenamiento.length > 150
            )
        ) {
            return res.status(400).json({
                mensaje: 'La condición de almacenamiento no puede superar los 150 caracteres'
            });
        }

        if (fecha_vencimiento) {
            if (
                typeof fecha_vencimiento !== 'string' ||
                !/^\d{4}-\d{2}-\d{2}$/.test(fecha_vencimiento)
            ) {
                return res.status(400).json({
                    mensaje: 'La fecha debe tener formato YYYY-MM-DD'
                });
            }

            const [anio, mes, dia] = fecha_vencimiento.split('-').map(Number);
            const fecha = new Date(Date.UTC(anio, mes - 1, dia));

            const fechaValida =
                fecha.getUTCFullYear() === anio &&
                fecha.getUTCMonth() === mes - 1 &&
                fecha.getUTCDate() === dia;

            if (!fechaValida) {
                return res.status(400).json({
                    mensaje: 'La fecha de vencimiento no es válida'
                });
            }
        }

        const id = await Alimento.registrar(
            donante.id,
            nombre.trim(),
            descripcion ? descripcion.trim() : null,
            categoria,
            Number(cantidad),
            unidad.trim(),
            fecha_vencimiento || null,
            condicion_almacenamiento
                ? condicion_almacenamiento.trim()
                : null
        );

        return res.status(201).json({
            mensaje: 'Donación registrada correctamente',
            alimento: {
                id,
                nombre: nombre.trim(),
                categoria,
                cantidad: Number(cantidad),
                unidad: unidad.trim(),
                estado: 'disponible'
            }
        });

    } catch (error) {
        console.error('Error al registrar donación:', error);
        return res.status(500).json({
            mensaje: 'Error al registrar la donación'
        });
    }
};

// ACTUALIZAR MIS DONACIONES
const actualizarDonacion = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const usuarioId = req.usuario.id;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de alimento inválido'
            });
        }

        const alimento = await Alimento.buscarPorIdDonante(id, usuarioId);

        if (!alimento) {
            return res.status(404).json({
                mensaje: 'No se encontró esta donación en tu cuenta'
            });
        }

        if (alimento.estado !== 'disponible') {
            return res.status(409).json({
                mensaje: 'Solo puedes editar donaciones que estén disponibles'
            });
        }

        const {
            nombre,
            descripcion,
            categoria,
            unidad,
            fecha_vencimiento,
            condicion_almacenamiento
        } = req.body;

        const categoriasPermitidas = [
            'abarrotes',
            'frutas',
            'verduras',
            'lacteos',
            'carnes',
            'panaderia',
            'otros'
        ];

        if (
            typeof nombre !== 'string' ||
            !nombre.trim() ||
            nombre.trim().length > 120
        ) {
            return res.status(400).json({
                mensaje: 'Ingresa un nombre de alimento válido'
            });
        }

        if (!categoriasPermitidas.includes(categoria)) {
            return res.status(400).json({
                mensaje: 'La categoría seleccionada no es válida'
            });
        }

        if (
            typeof unidad !== 'string' ||
            !unidad.trim() ||
            unidad.trim().length > 30
        ) {
            return res.status(400).json({
                mensaje: 'Ingresa una unidad válida'
            });
        }

        if (
            descripcion !== undefined &&
            descripcion !== null &&
            (typeof descripcion !== 'string' || descripcion.length > 1000)
        ) {
            return res.status(400).json({
                mensaje: 'La descripción no puede superar los 1000 caracteres'
            });
        }

        if (
            condicion_almacenamiento !== undefined &&
            condicion_almacenamiento !== null &&
            (
                typeof condicion_almacenamiento !== 'string' ||
                condicion_almacenamiento.length > 150
            )
        ) {
            return res.status(400).json({
                mensaje: 'La condición de almacenamiento no puede superar los 150 caracteres'
            });
        }

        if (fecha_vencimiento) {
            if (
                typeof fecha_vencimiento !== 'string' ||
                !/^\d{4}-\d{2}-\d{2}$/.test(fecha_vencimiento)
            ) {
                return res.status(400).json({
                    mensaje: 'La fecha debe tener formato YYYY-MM-DD'
                });
            }

            const [anio, mes, dia] = fecha_vencimiento.split('-').map(Number);
            const fecha = new Date(Date.UTC(anio, mes - 1, dia));

            if (
                fecha.getUTCFullYear() !== anio ||
                fecha.getUTCMonth() !== mes - 1 ||
                fecha.getUTCDate() !== dia
            ) {
                return res.status(400).json({
                    mensaje: 'La fecha de vencimiento no es válida'
                });
            }
        }

        await Alimento.actualizarPorDonante(
            id,
            usuarioId,
            nombre.trim(),
            descripcion ? descripcion.trim() : null,
            categoria,
            unidad.trim(),
            fecha_vencimiento || null,
            condicion_almacenamiento
                ? condicion_almacenamiento.trim()
                : null
        );

        return res.json({
            mensaje: 'Donación actualizada correctamente'
        });

    } catch (error) {
        console.error('Error al actualizar donación:', error);
        return res.status(500).json({
            mensaje: 'Error al actualizar la donación'
        });
    }
};

// LISTAR MI HISTORIAL DE ENTREGAS
const listarMiHistorial = async (req, res) => {
    try {
        const usuarioId = req.usuario.id;

        const donante = await Alimento.buscarDonantePorUsuario(usuarioId);

        if (!donante) {
            return res.status(404).json({
                mensaje: 'No se encontró tu perfil de donante'
            });
        }

        const entregas = await Entrega.listarPorDonante(usuarioId);

        const totalKg = entregas.reduce((total, entrega) => {
            const cantidad = Number(entrega.cantidad_entregada) || 0;

            if (entrega.unidad?.toLowerCase() === 'kg') {
                return total + cantidad;
            }

            return total;
        }, 0);

        return res.json({
            total: entregas.length,
            totalKg,
            entregas
        });

    } catch (error) {
        console.error('Error al obtener historial:', error);
        return res.status(500).json({
            mensaje: 'Error al obtener tu historial de entregas'
        });
    }
};

module.exports = {
    obtenerPerfil,
    listarMisDonaciones,
    registrarDonacion,
    actualizarDonacion,
    listarMiHistorial
};
