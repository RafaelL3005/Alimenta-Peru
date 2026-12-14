
const Alimento = require('../models/alimentoModel');

// CATEGORÍAS PERMITIDAS
const categoriasPermitidas = [
    'abarrotes',
    'frutas',
    'verduras',
    'lacteos',
    'carnes',
    'panaderia',
    'otros'
];

// ESTADOS PERMITIDOS
const estadosPermitidos = [
    'disponible',
    'reservado',
    'entregado',
    'vencido'
];

// VALIDAR TEXTO
const esTextoValido = (valor) => {
    return typeof valor === 'string' && valor.trim().length > 0;
};

// VALIDAR FECHA
const validarFecha = (fecha) => {
    if (!fecha) return true;

    if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
        return false;
    }

    const [anio, mes, dia] = fecha.split('-').map(Number);
    const fechaComprobada = new Date(Date.UTC(anio, mes - 1, dia));

    return (
        fechaComprobada.getUTCFullYear() === anio &&
        fechaComprobada.getUTCMonth() === mes - 1 &&
        fechaComprobada.getUTCDate() === dia
    );
};

// VALIDAR DATOS DEL ALIMENTO
const validarDatos = (
    nombre,
    categoria,
    cantidad,
    unidad,
    fechaVencimiento
) => {
    if (!esTextoValido(nombre)) {
        return 'El nombre del alimento es obligatorio';
    }

    if (nombre.trim().length > 120) {
        return 'El nombre no puede superar los 120 caracteres';
    }

    if (!categoriasPermitidas.includes(categoria)) {
        return 'La categoría seleccionada no es válida';
    }

    if (
        cantidad === undefined ||
        cantidad === null ||
        cantidad === '' ||
        !Number.isFinite(Number(cantidad)) ||
        Number(cantidad) <= 0
    ) {
        return 'La cantidad debe ser un número mayor que cero';
    }

    if (!esTextoValido(unidad) || unidad.trim().length > 30) {
        return 'Ingrese una unidad válida de medida';
    }

    if (!validarFecha(fechaVencimiento)) {
        return 'La fecha de vencimiento debe tener formato YYYY-MM-DD y ser válida';
    }

    return null;
};

// VALIDAR DONANTE
const validarDonante = async (donanteId) => {
    if (!Number.isInteger(donanteId) || donanteId <= 0) {
        return false;
    }

    const donante = await Alimento.buscarDonante(donanteId);
    return Boolean(donante);
};

// LISTAR ALIMENTOS
const listar = async (req, res) => {
    try {
        let alimentos;

        if (req.usuario.rol === 'administrador') {
            // El administrador consulta todo el inventario.
            alimentos = await Alimento.listar();

        } else if (req.usuario.rol === 'organizacion') {
            // La organización consulta solamente alimentos disponibles.
            alimentos = await Alimento.listarDisponibles();

        } else {
            return res.status(403).json({
                mensaje: 'No tienes permisos para consultar los alimentos'
            });
        }

        return res.json({
            total: alimentos.length,
            alimentos
        });

    } catch (error) {
        console.error('Error al listar alimentos:', error);

        return res.status(500).json({
            mensaje: 'Error al obtener los alimentos'
        });
    }
};

// OBTENER ALIMENTO POR ID
const obtener = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de alimento inválido'
            });
        }

        let alimento;

        if (req.usuario.rol === 'administrador') {
            alimento = await Alimento.buscarPorId(id);

        } else if (req.usuario.rol === 'organizacion') {
            // Solo puede consultar alimentos disponibles y no vencidos.
            alimento = await Alimento.buscarDisponiblePorId(id);

        } else {
            return res.status(403).json({
                mensaje: 'No tienes permisos para consultar este alimento'
            });
        }

        if (!alimento) {
            return res.status(404).json({
                mensaje: 'Alimento no encontrado o no disponible'
            });
        }

        return res.json({ alimento });

    } catch (error) {
        console.error('Error al obtener alimento:', error);

        return res.status(500).json({
            mensaje: 'Error al obtener el alimento'
        });
    }
};

// REGISTRAR ALIMENTO
const registrar = async (req, res) => {
    try {
        const {
            donante_id,
            nombre,
            descripcion,
            categoria,
            cantidad,
            unidad,
            fecha_vencimiento,
            condicion_almacenamiento
        } = req.body;

        const donanteId = Number(donante_id);

        const errorValidacion = validarDatos(
            nombre,
            categoria,
            cantidad,
            unidad,
            fecha_vencimiento
        );

        if (errorValidacion) {
            return res.status(400).json({
                mensaje: errorValidacion
            });
        }

        if (!await validarDonante(donanteId)) {
            return res.status(404).json({
                mensaje: 'El donante indicado no existe'
            });
        }

        if (
            descripcion !== undefined &&
            descripcion !== null &&
            (typeof descripcion !== 'string' || descripcion.length > 1000)
        ) {
            return res.status(400).json({
                mensaje: 'La descripción debe ser un texto de máximo 1000 caracteres'
            });
        }

        if (
            condicion_almacenamiento !== undefined &&
            condicion_almacenamiento !== null &&
            (typeof condicion_almacenamiento !== 'string' ||
                condicion_almacenamiento.length > 150)
        ) {
            return res.status(400).json({
                mensaje: 'La condición de almacenamiento debe ser un texto de máximo 150 caracteres'
            });
        }

        const id = await Alimento.registrar(
            donanteId,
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
            mensaje: 'Alimento registrado correctamente',
            alimento: {
                id,
                donante_id: donanteId,
                nombre: nombre.trim(),
                categoria,
                cantidad: Number(cantidad),
                unidad: unidad.trim(),
                fecha_vencimiento: fecha_vencimiento || null
            }
        });

    } catch (error) {
        console.error('Error al registrar alimento:', error);

        return res.status(500).json({
            mensaje: 'Error al registrar el alimento'
        });
    }
};

// ACTUALIZAR DATOS DEL ALIMENTO
const actualizar = async (req, res) => {
    try {
        const id = Number(req.params.id);

        const {
            donante_id,
            nombre,
            descripcion,
            categoria,
            unidad,
            fecha_vencimiento,
            condicion_almacenamiento
        } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de alimento inválido'
            });
        }

        const alimento = await Alimento.buscarPorId(id);

        if (!alimento) {
            return res.status(404).json({
                mensaje: 'Alimento no encontrado'
            });
        }

        // La cantidad y el estado no se reciben desde la edición.
        const donanteId = Number(donante_id);

        if (!await validarDonante(donanteId)) {
            return res.status(404).json({
                mensaje: 'El donante indicado no existe'
            });
        }

        const errorValidacion = validarDatos(
            nombre,
            categoria,
            1,
            unidad,
            fecha_vencimiento
        );

        if (errorValidacion) {
            return res.status(400).json({
                mensaje: errorValidacion
            });
        }

        if (
            descripcion !== undefined &&
            descripcion !== null &&
            (typeof descripcion !== 'string' || descripcion.length > 1000)
        ) {
            return res.status(400).json({
                mensaje: 'La descripción debe ser un texto de máximo 1000 caracteres'
            });
        }

        if (
            condicion_almacenamiento !== undefined &&
            condicion_almacenamiento !== null &&
            (typeof condicion_almacenamiento !== 'string' ||
                condicion_almacenamiento.length > 150)
        ) {
            return res.status(400).json({
                mensaje: 'La condición de almacenamiento debe ser un texto de máximo 150 caracteres'
            });
        }

        // Se conserva la cantidad y el estado actuales.
        await Alimento.actualizar(
            id,
            donanteId,
            nombre.trim(),
            descripcion ? descripcion.trim() : null,
            categoria,
            Number(alimento.cantidad),
            unidad.trim(),
            fecha_vencimiento || null,
            condicion_almacenamiento
                ? condicion_almacenamiento.trim()
                : null,
            alimento.estado
        );

        return res.json({
            mensaje: 'Alimento actualizado correctamente'
        });

    } catch (error) {
        console.error('Error al actualizar alimento:', error);

        return res.status(500).json({
            mensaje: 'Error al actualizar el alimento'
        });
    }
};

// ELIMINAR ALIMENTO
const eliminar = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de alimento inválido'
            });
        }

        const alimento = await Alimento.buscarPorId(id);

        if (!alimento) {
            return res.status(404).json({
                mensaje: 'Alimento no encontrado'
            });
        }

        await Alimento.eliminar(id);

        return res.json({
            mensaje: 'Alimento eliminado correctamente'
        });

    } catch (error) {
        console.error('Error al eliminar alimento:', error);

        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                mensaje: 'No se puede eliminar el alimento porque tiene solicitudes relacionadas'
            });
        }

        return res.status(500).json({
            mensaje: 'Error al eliminar el alimento'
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
