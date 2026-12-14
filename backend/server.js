
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/database');

const authRoutes = require('./routes/authRoutes');
const usuariosRoutes = require('./routes/usuariosRoutes');
const donanteRoutes = require('./routes/donanteRoutes');
const organizacionRoutes = require('./routes/organizacionRoutes');
const alimentoRoutes = require('./routes/alimentoRoutes');
const solicitudRoutes = require('./routes/solicitudRoutes');
const entregaRoutes = require('./routes/entregaRoutes');
const reporteRoutes = require('./routes/reporteRoutes');
const donantePortalRoutes = require('./routes/donantePortalRoutes');

const app = express();

// Verificar variables necesarias
if (!process.env.JWT_SECRET) {
    console.error('Falta configurar JWT_SECRET en el archivo .env');
    process.exit(1);
}

// Configuración de CORS
const origenesPermitidos = [
    'http://localhost:5173'
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || origenesPermitidos.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error('Origen no permitido por CORS'));
    }
}));

// Middlewares generales
app.use(express.json({ limit: '10kb' }));

// Ruta principal
app.get('/', (req, res) => {
    res.json({
        proyecto: 'Alimenta Perú',
        mensaje: 'API de donación y distribución de alimentos',
        estado: 'Servidor funcionando'
    });
});

// Verificar conexión con MySQL
app.get('/api/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');

        res.json({
            servidor: 'Conectado',
            base_datos: 'Conectada'
        });
    } catch (error) {
        console.error('Error de conexión:', error.message);

        res.status(500).json({
            mensaje: 'Error al conectar con MySQL'
        });
    }
});

// Rutas de autenticación
app.use('/api/auth', authRoutes);

// Rutas administrativas
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/donantes', donanteRoutes);
app.use('/api/organizaciones', organizacionRoutes);
app.use('/api/alimentos', alimentoRoutes);
app.use('/api/solicitudes', solicitudRoutes);
app.use('/api/entregas', entregaRoutes);
app.use('/api/reportes', reporteRoutes);

// Portal del donante
app.use('/api/donante', donantePortalRoutes);

// Ruta no encontrada
app.use((req, res) => {
    res.status(404).json({
        mensaje: 'Ruta no encontrada'
    });
});

// Manejo general de errores
app.use((error, req, res, next) => {
    console.error('Error del servidor:', error.message);

    if (error.message === 'Origen no permitido por CORS') {
        return res.status(403).json({
            mensaje: 'Origen no autorizado'
        });
    }

    if (error.type === 'entity.too.large') {
        return res.status(413).json({
            mensaje: 'El contenido enviado supera el límite permitido'
        });
    }

    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
        return res.status(400).json({
            mensaje: 'El formato JSON enviado no es válido'
        });
    }

    res.status(500).json({
        mensaje: 'Error interno del servidor'
    });
});

// Puerto
const PORT = process.env.PORT || 3000;

// Iniciar servidor
app.listen(PORT, () => {
    console.log('=================================');
    console.log('       ALIMENTA PERÚ API');
    console.log('=================================');
    console.log(`Servidor: http://localhost:${PORT}`);
    console.log('Estado: En ejecución');
});
