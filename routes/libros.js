const express = require('express');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validateLibro, handleValidationErrors } = require('../middleware/validation');
const Libro = require('../models/Libro');

const router = express.Router();

// Obtener todos los libros (público con paginación y búsqueda)
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search, 
      categoria, 
      autor 
    } = req.query;

    const filter = { activo: true };
    
    // Filtro de búsqueda
    if (search) {
      filter.$text = { $search: search };
    }
    
    if (categoria) {
      filter.categoria = new RegExp(categoria, 'i');
    }
    
    if (autor) {
      filter.autor = new RegExp(autor, 'i');
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { titulo: 1 }
    };

    const libros = await Libro.find(filter)
      .limit(options.limit * 1)
      .skip((options.page - 1) * options.limit)
      .sort(options.sort);

    const total = await Libro.countDocuments(filter);

    res.json({
      libros,
      totalPages: Math.ceil(total / options.limit),
      currentPage: options.page,
      total
    });

  } catch (error) {
    console.error('Error obteniendo libros:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Obtener libro por ID
router.get('/:id', async (req, res) => {
  try {
    const libro = await Libro.findById(req.params.id);
    
    if (!libro || !libro.activo) {
      return res.status(404).json({ error: 'Libro no encontrado' });
    }

    res.json(libro);

  } catch (error) {
    console.error('Error obteniendo libro:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Crear nuevo libro (solo admin)
router.post('/', authenticateToken, requireRole(['admin']), validateLibro, handleValidationErrors, async (req, res) => {
  try {
    const libro = new Libro(req.body);
    await libro.save();

    res.status(201).json({
      message: 'Libro creado exitosamente',
      libro
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'El ISBN ya existe' });
    }
    console.error('Error creando libro:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Actualizar libro (solo admin)
router.put('/:id', authenticateToken, requireRole(['admin']), validateLibro, handleValidationErrors, async (req, res) => {
  try {
    const libro = await Libro.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!libro) {
      return res.status(404).json({ error: 'Libro no encontrado' });
    }

    res.json({
      message: 'Libro actualizado exitosamente',
      libro
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'El ISBN ya existe' });
    }
    console.error('Error actualizando libro:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Eliminar libro (soft delete - solo admin)
router.delete('/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const libro = await Libro.findByIdAndUpdate(
      req.params.id,
      { activo: false },
      { new: true }
    );

    if (!libro) {
      return res.status(404).json({ error: 'Libro no encontrado' });
    }

    res.json({ message: 'Libro eliminado exitosamente' });

  } catch (error) {
    console.error('Error eliminando libro:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Obtener categorías únicas
router.get('/categorias/unique', async (req, res) => {
  try {
    const categorias = await Libro.distinct('categoria', { activo: true });
    res.json(categorias.sort());
  } catch (error) {
    console.error('Error obteniendo categorías:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Obtener autores únicos
router.get('/autores/unique', async (req, res) => {
  try {
    const autores = await Libro.distinct('autor', { activo: true });
    res.json(autores.sort());
  } catch (error) {
    console.error('Error obteniendo autores:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;