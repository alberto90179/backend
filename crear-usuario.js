// crear-usuario.js - Script para crear usuario de prueba
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

async function crearUsuario() {
    try {
        console.log('🔗 Conectando a MongoDB...');
        
        // Conectar a MongoDB
        await mongoose.connect('mongodb://localhost:27017/biblioteca_digital', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        
        console.log('✅ Conectado a MongoDB');

        // Esquema simple de usuario
        const usuarioSchema = new mongoose.Schema({
            nombre: String,
            email: { type: String, unique: true },
            password: String,
            rol: String,
            activo: Boolean,
            fechaRegistro: Date
        });

        const Usuario = mongoose.model('Usuario', usuarioSchema);

        // Datos del usuario a crear
        const email = "usuario@seguro.com";
        const passwordPlana = "Seguro123!";
        
        console.log('🗑️  Eliminando usuario existente si existe...');
        await Usuario.deleteOne({ email: email });
        
        console.log('🔐 Hasheando contraseña...');
        const salt = await bcrypt.genSalt(12);
        const passwordHash = await bcrypt.hash(passwordPlana, salt);
        
        console.log('👤 Creando nuevo usuario...');
        const usuario = new Usuario({
            nombre: "Usuario Seguro",
            email: email,
            password: passwordHash,
            rol: "usuario",
            activo: true,
            fechaRegistro: new Date()
        });
        
        await usuario.save();
        
        console.log('✅ USUARIO CREADO EXITOSAMENTE!');
        console.log('================================');
        console.log('📧 Email:', email);
        console.log('🔐 Contraseña:', passwordPlana);
        console.log('================================');
        
        // Verificación adicional
        console.log('🔍 Verificando contraseña...');
        const usuarioVerificado = await Usuario.findOne({ email: email });
        const passwordValido = await bcrypt.compare(passwordPlana, usuarioVerificado.password);
        console.log('✅ Contraseña verificada:', passwordValido);
        
        await mongoose.connection.close();
        console.log('✅ Conexión cerrada. Listo para usar!');
        
    } catch (error) {
        console.error('❌ ERROR:', error.message);
        if (error.code === 11000) {
            console.log('ℹ️  El usuario ya existe, pero se recreó correctamente.');
        }
    }
}

// Ejecutar
crearUsuario();