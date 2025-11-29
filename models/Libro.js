const mongoose = require('mongoose');

const libroSchema = new mongoose.Schema({
  titulo: {
    type: String,
    required: [true, 'El título es requerido'],
    maxlength: 200,
    trim: true
  },
  autor: {
    type: String,
    required: [true, 'El autor es requerido'],
    maxlength: 100,
    trim: true
  },
  isbn: {
    type: String,
    unique: true,
    sparse: true,
    trim: true
  },
  categoria: {
    type: String,
    required: [true, 'La categoría es requerida'],
    maxlength: 50,
    trim: true
  },
  descripcion: {
    type: String,
    maxlength: 1000,
    trim: true
  },
  ejemplares: {
    type: Number,
    required: [true, 'Los ejemplares son requeridos'],
    min: 0,
    default: 1
  },
  ejemplaresDisponibles: {
    type: Number,
    min: 0,
    default: function() { return this.ejemplares; }
  },
  imagen: {
    type: String,
    default: '/assets/libro-default.jpg'
  },
  anioPublicacion: {
    type: Number,
    min: 1000,
    max: new Date().getFullYear()
  },
  editorial: {
    type: String,
    maxlength: 100,
    trim: true
  },
  activo: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Índices para búsqueda eficiente
libroSchema.index({ titulo: 'text', autor: 'text', descripcion: 'text' });
libroSchema.index({ categoria: 1 });
libroSchema.index({ autor: 1 });

// Middleware para actualizar ejemplares disponibles
libroSchema.pre('save', function(next) {
  if (this.isModified('ejemplares')) {
    this.ejemplaresDisponibles = this.ejemplares;
  }
  next();
});

module.exports = mongoose.model('Libro', libroSchema);