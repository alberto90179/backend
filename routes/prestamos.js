const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const Prestamo = require('../models/Prestamo');

const router = express.Router();

// Obtener préstamos del usuario
router.get('/', authenticateToken, async (req, res) => {
    try {
        const prestamos = await Prestamo.find({ usuario: req.user.userId })
            .populate('libro')
            .sort({ fechaPrestamo: -1 });
        
        res.json(prestamos);
    } catch (error) {
        console.error('Error obteniendo préstamos:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Crear préstamo
router.post('/', authenticateToken, async (req, res) => {
    try {
        const { libroId } = req.body;
        
        const prestamo = new Prestamo({
            usuario: req.user.userId,
            libro: libroId,
            fechaDevolucion: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 días
        });
        
        await prestamo.save();
        await prestamo.populate('libro');
        
        res.status(201).json({ message: 'Préstamo creado exitosamente', prestamo });
    } catch (error) {
        console.error('Error creando préstamo:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

module.exports = router;