// crear-admin.js - Script para crear administrador
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

async function crearAdmin() {
    try {
        console.log('🔗 Conectando a MongoDB...');
        
        await mongoose.connect('mongodb://localhost:27017/biblioteca_digital');
        console.log('✅ Conectado a MongoDB');

        const usuarioSchema = new mongoose.Schema({
            nombre: String,
            email: String,
            password: String,
            rol: String,
            activo: Boolean
        });

        const Usuario = mongoose.model('Usuario', usuarioSchema);

        // DATOS DEL ADMIN - CONTRASEÑA GARANTIZADA
        const email = "admin@biblioteca.com";
        const passwordPlana = "Admin123!";
        
        console.log('🗑️  Eliminando admin existente...');
        await Usuario.deleteOne({ email: email });
        
        console.log('🔐 Hasheando contraseña...');
        const salt = await bcrypt.genSalt(12);
        const passwordHash = await bcrypt.hash(passwordPlana, salt);
        
        console.log('👑 Creando administrador...');
        const admin = new Usuario({
            nombre: "Administrador Sistema",
            email: email,
            password: passwordHash,
            rol: "admin",
            activo: true,
            fechaRegistro: new Date()
        });
        
        await admin.save();
        
        console.log('✅ ADMINISTRADOR CREADO EXITOSAMENTE!');
        console.log('================================');
        console.log('📧 Email:', email);
        console.log('🔐 Contraseña:', passwordPlana);
        console.log('🎯 Rol: admin');
        console.log('================================');
        
        // Verificación
        const adminVerificado = await Usuario.findOne({ email: email });
        const passwordValido = await bcrypt.compare(passwordPlana, adminVerificado.password);
        console.log('✅ Contraseña verificada:', passwordValido);
        console.log('✅ Rol verificado:', adminVerificado.rol);
        
        await mongoose.connection.close();
        console.log('✅ Listo! Puedes iniciar sesión como administrador.');
        
    } catch (error) {
        console.error('❌ ERROR:', error.message);
    }
}

crearAdmin();