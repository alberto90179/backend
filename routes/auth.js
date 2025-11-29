const express = require('express');
const jwt = require('jsonwebtoken');
const { securityConfig } = require('../config/security');
const { validateLogin, validateRegistro, handleValidationErrors } = require('../middleware/validation');
const Usuario = require('../models/Usuario');

const router = express.Router();

// Registro de nuevo usuario
router.post('/registro', validateRegistro, handleValidationErrors, async (req, res) => {
    try {
        const { nombre, email, password, rol } = req.body;

        // VERIFICACIÓN: Ver si el usuario ya existe
        const usuarioExistente = await Usuario.findOne({ email });
        if (usuarioExistente) {
            return res.status(400).json({ error: 'El email ya está registrado' });
        }

        // CREAR usuario - la contraseña se encripta automáticamente
        const usuario = new Usuario({ 
            nombre, 
            email, 
            password,  // Se encripta automáticamente por el pre('save')
            rol: rol || 'usuario' 
        });

        await usuario.save();

        // Generar tokens
        const accessToken = jwt.sign(
            { userId: usuario._id, email: usuario.email, rol: usuario.rol },
            securityConfig.jwt.secret,
            { 
                expiresIn: securityConfig.jwt.expiresIn,
                issuer: securityConfig.jwt.issuer,
                audience: securityConfig.jwt.audience
            }
        );

        const refreshToken = jwt.sign(
            { userId: usuario._id },
            securityConfig.jwt.refreshSecret,
            { 
                expiresIn: securityConfig.jwt.refreshExpiresIn,
                issuer: securityConfig.jwt.issuer,
                audience: securityConfig.jwt.audience
            }
        );

        // Guardar refresh token (SIN encriptar por ahora)
        usuario.refreshToken = refreshToken;
        await usuario.save();

        res.status(201).json({
            message: 'Usuario registrado exitosamente',
            accessToken,
            refreshToken,
            usuario: {
                id: usuario._id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error('Error en registro:', error);
        
        // Manejar errores de duplicado de email
        if (error.code === 11000) {
            return res.status(400).json({ error: 'El email ya está registrado' });
        }
        
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Login de usuario - VERSIÓN CORREGIDA
router.post('/login', validateLogin, handleValidationErrors, async (req, res) => {
    try {
        const { email, password } = req.body;

        console.log('🔐 Intentando login para:', email);

        // CORRECCIÓN: Incluir explícitamente el campo password
        const usuario = await Usuario.findOne({ email: email.toLowerCase() })
            .select('+password +refreshToken'); // ✅ INCLUIR password

        if (!usuario) {
            console.log('❌ Usuario no encontrado:', email);
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        if (!usuario.activo) {
            console.log('❌ Usuario inactivo:', email);
            return res.status(401).json({ error: 'Cuenta desactivada' });
        }

        console.log('🔍 Usuario encontrado, verificando contraseña...');

        // Verificar contraseña
        const passwordValido = await usuario.compararPassword(password);
        console.log('✅ Resultado verificación contraseña:', passwordValido);

        if (!passwordValido) {
            console.log('❌ Contraseña incorrecta para:', email);
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        // Generar tokens
        const accessToken = jwt.sign(
            { userId: usuario._id, email: usuario.email, rol: usuario.rol },
            securityConfig.jwt.secret,
            { 
                expiresIn: securityConfig.jwt.expiresIn,
                issuer: securityConfig.jwt.issuer,
                audience: securityConfig.jwt.audience
            }
        );

        const refreshToken = jwt.sign(
            { userId: usuario._id },
            securityConfig.jwt.refreshSecret,
            { 
                expiresIn: securityConfig.jwt.refreshExpiresIn,
                issuer: securityConfig.jwt.issuer,
                audience: securityConfig.jwt.audience
            }
        );

        // Guardar refresh token (SIN encriptar por ahora)
        usuario.refreshToken = refreshToken;
        usuario.ultimoAcceso = new Date();
        await usuario.save();

        console.log('✅ Login exitoso para:', email);

        res.json({
            message: 'Login exitoso',
            accessToken,
            refreshToken,
            usuario: {
                id: usuario._id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error('❌ Error en login:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Refresh token (SIN encriptación por ahora)
router.post('/refresh', async (req, res) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(401).json({ error: 'Refresh token requerido' });
        }

        // Buscar usuario por refresh token
        const usuario = await Usuario.findOne({ refreshToken: refreshToken });

        if (!usuario) {
            return res.status(403).json({ error: 'Refresh token inválido' });
        }

        // Generar nuevos tokens
        const newAccessToken = jwt.sign(
            { userId: usuario._id, email: usuario.email, rol: usuario.rol },
            securityConfig.jwt.secret,
            { 
                expiresIn: securityConfig.jwt.expiresIn,
                issuer: securityConfig.jwt.issuer,
                audience: securityConfig.jwt.audience
            }
        );

        const newRefreshToken = jwt.sign(
            { userId: usuario._id },
            securityConfig.jwt.refreshSecret,
            { 
                expiresIn: securityConfig.jwt.refreshExpiresIn,
                issuer: securityConfig.jwt.issuer,
                audience: securityConfig.jwt.audience
            }
        );

        // Actualizar refresh token
        usuario.refreshToken = newRefreshToken;
        await usuario.save();

        res.json({
            accessToken: newAccessToken,
            refreshToken: newRefreshToken
        });

    } catch (error) {
        console.error('Error en refresh token:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Logout
router.post('/logout', async (req, res) => {
    try {
        const { refreshToken } = req.body;

        // Eliminar refresh token
        await Usuario.findOneAndUpdate(
            { refreshToken: refreshToken },
            { $unset: { refreshToken: 1 } }
        );

        res.json({ message: 'Logout exitoso' });

    } catch (error) {
        console.error('Error en logout:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

module.exports = router;