const jwt = require('jsonwebtoken');
const Utente = require('../models/Utente');
const { findUtenteById, isLocalDataMode } = require('../data/store');

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ message: 'Accesso richiesto' });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET || 'book-order-dev-secret');
    const utente = isLocalDataMode()
      ? await findUtenteById(payload.id)
      : await Utente.findById(payload.id).select('-password');

    if (!utente) {
      return res.status(401).json({ message: 'Sessione non valida' });
    }

    req.user = utente;
    next();
  } catch (errore) {
    return res.status(401).json({ message: 'Sessione scaduta o non valida' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Permesso negato' });
    }

    next();
  };
}

module.exports = { requireAuth, requireRole };
