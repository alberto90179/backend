const express = require('express');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Ruta básica de reportes
router.get('/', authenticateToken, requireRole(['admin']), (req, res) => {
    res.json({ message: 'Módulo de reportes - En desarrollo' });
});

module.exports = router;