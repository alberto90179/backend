const mongoose = require('mongoose');

const securityAuditSchema = new mongoose.Schema({
  eventType: {
    type: String,
    required: true,
    enum: [
      'LOGIN_ATTEMPT',
      'LOGIN_EXITOSO',
      'LOGIN_FALLIDO',
      'LOGOUT',
      'TOKEN_REFRESH',
      'REGISTRO_EXITOSO',
      'ACCESO_DENEGADO',
      'RATE_LIMIT_EXCEDIDO',
      'SQL_INJECTION_ATTEMPT',
      'XSS_ATTEMPT',
      'DATA_BREACH_ATTEMPT'
    ]
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario'
  },
  email: String,
  ip: String,
  userAgent: String,
  details: mongoose.Schema.Types.Mixed,
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const SecurityAudit = mongoose.model('SecurityAudit', securityAuditSchema);

// Métodos estáticos para logging
SecurityAudit.logSecurityEvent = async (eventType, data = {}) => {
  try {
    const audit = new SecurityAudit({
      eventType,
      userId: data.userId,
      email: data.email,
      ip: data.ip,
      userAgent: data.userAgent,
      details: data
    });
    await audit.save();
    console.log(`🔒 Auditoría: ${eventType} - ${data.email || data.ip}`);
  } catch (error) {
    console.error('Error guardando auditoría:', error);
  }
};

// Método para generar reportes
SecurityAudit.generateReport = async (startDate, endDate) => {
  try {
    const matchStage = {
      timestamp: {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      }
    };

    const report = await SecurityAudit.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$eventType',
          count: { $sum: 1 },
          lastOccurrence: { $max: '$timestamp' }
        }
      },
      {
        $project: {
          eventType: '$_id',
          count: 1,
          lastOccurrence: 1,
          _id: 0
        }
      }
    ]);

    const totalEvents = await SecurityAudit.countDocuments(matchStage);
    const failedLogins = await SecurityAudit.countDocuments({
      ...matchStage,
      eventType: 'LOGIN_FALLIDO'
    });
    const securityBreaches = await SecurityAudit.countDocuments({
      ...matchStage,
      eventType: { $in: ['SQL_INJECTION_ATTEMPT', 'XSS_ATTEMPT', 'DATA_BREACH_ATTEMPT'] }
    });

    return {
      totalEvents,
      failedLogins,
      securityBreaches,
      eventsByType: report,
      reportPeriod: {
        start: startDate,
        end: endDate
      }
    };
  } catch (error) {
    console.error('Error generando reporte:', error);
    throw error;
  }
};

module.exports = SecurityAudit;