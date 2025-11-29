const crypto = require('crypto');

// Configuración de seguridad
const securityConfig = {
  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'fallback_secret_32_chars_long_123',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'fallback_refresh_secret_32_chars',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    issuer: 'biblioteca-digital-api',
    audience: 'biblioteca-digital-app'
  },
  
  // Encryption
  encryption: {
    algorithm: 'aes-256-gcm',
    key: process.env.ENCRYPTION_KEY || 'fallback_encryption_key_32_bytes!!',
    ivLength: 16,
    saltRounds: 12
  },
  
  // Password Policy
  passwordPolicy: {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    blockCommon: true
  },
  
  // Rate Limiting
  rateLimiting: {
    auth: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 5
    },
    api: {
      windowMs: 60 * 1000, // 1 minute
      max: 30
    }
  }
};

// Función para encriptar datos sensibles
const encrypt = (text) => {
  const iv = crypto.randomBytes(securityConfig.encryption.ivLength);
  const cipher = crypto.createCipheriv(
    securityConfig.encryption.algorithm, 
    Buffer.from(securityConfig.encryption.key), 
    iv
  );
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  
  return {
    iv: iv.toString('hex'),
    data: encrypted,
    tag: authTag.toString('hex')
  };
};

// Función para desencriptar datos
const decrypt = (encryptedData) => {
  const decipher = crypto.createDecipheriv(
    securityConfig.encryption.algorithm,
    Buffer.from(securityConfig.encryption.key),
    Buffer.from(encryptedData.iv, 'hex')
  );
  
  decipher.setAuthTag(Buffer.from(encryptedData.tag, 'hex'));
  
  let decrypted = decipher.update(encryptedData.data, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
};

module.exports = { securityConfig, encrypt, decrypt };