const express = require('express');
const { authenticateToken, requireRole } = require('../middleware/auth');
const Usuario = require('../models/Usuario');

const router = express.Router();

// Obtener todos los usuarios (solo admin)
router.get('/', authenticateToken, requireRole(['admin']), async (req, res) => {
    try {
        const { page = 1, limit = 10, search } = req.query;

        const filter = {};
        if (search) {
            filter.$or = [
                { nombre: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const usuarios = await Usuario.find(filter)
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ fechaRegistro: -1 });

        const total = await Usuario.countDocuments(filter);

        res.json({ usuarios, totalPages: Math.ceil(total / limit), currentPage: page, total });

    } catch (error) {
        console.error('Error obteniendo usuarios:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

module.exports = router;