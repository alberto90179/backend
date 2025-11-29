const { body, validationResult } = require('express-validator');

// Validación de registro de usuario
const validateRegistro = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Debe proporcionar un email válido'),
  
  body('password')
    .isLength({ min: 8 })
    .withMessage('La contraseña debe tener al menos 8 caracteres')
    .matches(/[A-Z]/)
    .withMessage('La contraseña debe contener al menos una mayúscula')
    .matches(/[a-z]/)
    .withMessage('La contraseña debe contener al menos una minúscula')
    .matches(/[0-9]/)
    .withMessage('La contraseña debe contener al menos un número')
    .matches(/[!@#$%^&*]/)
    .withMessage('La contraseña debe contener al menos un carácter especial'),
  
  body('nombre')
    .isLength({ min: 2, max: 100 })
    .trim()
    .escape()
    .withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  
  body('rol')
    .isIn(['usuario', 'admin'])
    .withMessage('Rol debe ser usuario o admin')
];

// Validación de login
const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Debe proporcionar un email válido'),
  
  body('password')
    .notEmpty()
    .withMessage('La contraseña es requerida')
];

// Validación de libro
const validateLibro = [
  body('titulo')
    .isLength({ min: 1, max: 200 })
    .trim()
    .escape()
    .withMessage('El título es requerido y máximo 200 caracteres'),
  
  body('autor')
    .isLength({ min: 1, max: 100 })
    .trim()
    .escape()
    .withMessage('El autor es requerido'),
  
  body('isbn')
    .optional()
    .isISBN()
    .withMessage('ISBN debe ser válido'),
  
  body('categoria')
    .isLength({ min: 1, max: 50 })
    .trim()
    .escape()
    .withMessage('La categoría es requerida'),
  
  body('ejemplares')
    .isInt({ min: 0 })
    .withMessage('Los ejemplares deben ser un número positivo')
];

// Middleware para manejar errores de validación
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Errores de validación',
      details: errors.array()
    });
  }
  next();
};

module.exports = {
  validateRegistro,
  validateLogin,
  validateLibro,
  handleValidationErrors
};