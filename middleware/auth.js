const jwt = require('jsonwebtoken');
const { securityConfig } = require('../config/security');

// Middleware de autenticación JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Token de acceso requerido' });
  }

  jwt.verify(token, securityConfig.jwt.secret, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido o expirado' });
    }
    
    req.user = user;
    next();
  });
};

// Middleware de autorización por roles
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Usuario no autenticado' });
    }

    if (!roles.includes(req.user.rol)) {
      return res.status(403).json({ error: 'Permisos insuficientes' });
    }

    next();
  };
};

// Middleware para validar refresh token
const authenticateRefreshToken = (req, res, next) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({ error: 'Refresh token requerido' });
  }

  jwt.verify(refreshToken, securityConfig.jwt.refreshSecret, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Refresh token inválido' });
    }
    
    req.user = user;
    next();
  });
};

module.exports = { authenticateToken, requireRole, authenticateRefreshToken };