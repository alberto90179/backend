const mongoose = require('mongoose');

const prestamoSchema = new mongoose.Schema({
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: [true, 'El usuario es requerido']
  },
  libro: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Libro',
    required: [true, 'El libro es requerido']
  },
  fechaPrestamo: {
    type: Date,
    default: Date.now,
    required: true
  },
  fechaDevolucion: {
    type: Date,
    required: [true, 'La fecha de devolución es requerida']
  },
  fechaDevolucionReal: {
    type: Date
  },
  estado: {
    type: String,
    enum: ['activo', 'devuelto', 'vencido'],
    default: 'activo'
  },
  renovaciones: {
    type: Number,
    default: 0,
    max: 2
  },
  multa: {
    type: Number,
    default: 0,
    min: 0
  },
  observaciones: {
    type: String,
    maxlength: 500,
    trim: true
  }
}, {
  timestamps: true
});

// Índices para consultas eficientes
prestamoSchema.index({ usuario: 1, estado: 1 });
prestamoSchema.index({ libro: 1, estado: 1 });
prestamoSchema.index({ fechaDevolucion: 1 });

// Middleware para actualizar disponibilidad del libro
prestamoSchema.pre('save', async function(next) {
  if (this.isNew) {
    // Disminuir ejemplares disponibles al crear préstamo
    const Libro = mongoose.model('Libro');
    await Libro.findByIdAndUpdate(this.libro, { 
      $inc: { ejemplaresDisponibles: -1 } 
    });
  }
  
  if (this.isModified('estado') && this.estado === 'devuelto' && !this.fechaDevolucionReal) {
    this.fechaDevolucionReal = new Date();
    
    // Aumentar ejemplares disponibles al devolver
    const Libro = mongoose.model('Libro');
    await Libro.findByIdAndUpdate(this.libro, { 
      $inc: { ejemplaresDisponibles: 1 } 
    });
    
    // Calcular multa si hay retraso
    if (this.fechaDevolucionReal > this.fechaDevolucion) {
      const diasRetraso = Math.ceil((this.fechaDevolucionReal - this.fechaDevolucion) / (1000 * 60 * 60 * 24));
      this.multa = diasRetraso * 10; // $10 por día de retraso
    }
  }
  
  next();
});

// Método estático para verificar disponibilidad
prestamoSchema.statics.verificarDisponibilidad = async function(libroId) {
  const Libro = mongoose.model('Libro');
  const libro = await Libro.findById(libroId);
  return libro && libro.ejemplaresDisponibles > 0;
};

module.exports = mongoose.model('Prestamo', prestamoSchema);