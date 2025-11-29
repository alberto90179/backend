const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// Middlewares básicos
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100 // límite de 100 peticiones por ventana
});
app.use('/api/', limiter);

// Conexión a MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/biblioteca_digital')
    .then(() => console.log('✅ Conectado a MongoDB'))
    .catch(err => console.error('❌ Error MongoDB:', err));

// Importar rutas (con verificación de existencia)
try {
    const authRoutes = require('./routes/auth');
    const libroRoutes = require('./routes/libros');
    const usuarioRoutes = require('./routes/usuarios');
    const prestamoRoutes = require('./routes/prestamos');
    const reportRoutes = require('./routes/reports');

    // Usar rutas
    app.use('/api/auth', authRoutes);
    app.use('/api/libros', libroRoutes);
    app.use('/api/usuarios', usuarioRoutes);
    app.use('/api/prestamos', prestamoRoutes);
    app.use('/api/reports', reportRoutes);

    console.log('✅ Todas las rutas cargadas correctamente');
} catch (error) {
    console.error('❌ Error cargando rutas:', error.message);
}

// Ruta de salud
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'API funcionando correctamente',
        timestamp: new Date().toISOString()
    });
});

// Ruta de prueba simple
app.get('/api/test', (req, res) => {
    res.json({ message: 'API de Biblioteca Digital funcionando!' });
});

// Manejo de errores
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    res.status(500).json({ 
        error: 'Error interno del servidor',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Algo salió mal'
    });
});

// Ruta no encontrada
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor ejecutándose en puerto ${PORT}`);
    console.log(`📚 Biblioteca Digital API - Entorno: ${process.env.NODE_ENV || 'development'}`);
});