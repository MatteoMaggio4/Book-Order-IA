const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Utente = require('../models/Utente');
const { requireAuth } = require('../middleware/auth');
const { createUtente, findUtenteByEmail, isLocalDataMode } = require('../data/store');

const router = express.Router();

function creaToken(utente) {
  return jwt.sign(
    {
      id: utente._id,
      email: utente.email,
      role: utente.role,
    },
    process.env.JWT_SECRET || 'book-order-dev-secret',
    { expiresIn: '7d' }
  );
}

function serializzaUtente(utente) {
  return {
    id: utente._id,
    name: utente.name,
    email: utente.email,
    role: utente.role,
  };
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role = 'utente', waiterCode = '' } = req.body;
    const normalizedRole = role === 'cameriere' ? 'cameriere' : 'utente';

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Compila tutti i campi' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'La password deve avere almeno 6 caratteri' });
    }

    if (normalizedRole === 'cameriere' && process.env.WAITER_CODE && waiterCode !== process.env.WAITER_CODE) {
      return res.status(403).json({ message: 'Codice staff non valido' });
    }

    const utenteEsistente = isLocalDataMode()
      ? await findUtenteByEmail(email)
      : await Utente.findOne({ email: email.toLowerCase().trim() });

    if (utenteEsistente) {
      return res.status(400).json({ message: 'Email gia registrata' });
    }

    const passwordCriptata = await bcrypt.hash(password, 10);

    const normalizedEmail = email.toLowerCase().trim();
    const nuovoUtente = isLocalDataMode()
      ? await createUtente({
          name,
          email: normalizedEmail,
          password: passwordCriptata,
          role: normalizedRole,
        })
      : await Utente.create({
          name,
          email: normalizedEmail,
          password: passwordCriptata,
          role: normalizedRole,
        });

    const token = creaToken(nuovoUtente);

    return res.status(201).json({
      message: 'Utente registrato',
      token,
      utente: serializzaUtente(nuovoUtente),
    });
  } catch (errore) {
    return res.status(500).json({ message: 'Errore durante la registrazione' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Compila tutti i campi' });
    }

    const utente = isLocalDataMode()
      ? await findUtenteByEmail(email)
      : await Utente.findOne({ email: email.toLowerCase().trim() });

    if (!utente) {
      return res.status(400).json({ message: 'Email o password errate' });
    }

    const passwordCorretta = await bcrypt.compare(password, utente.password);

    if (!passwordCorretta) {
      return res.status(400).json({ message: 'Email o password errate' });
    }

    const token = creaToken(utente);

    return res.status(200).json({
      message: 'Autenticazione effettuata',
      token,
      utente: serializzaUtente(utente),
    });
  } catch (errore) {
    return res.status(500).json({ message: 'Errore del server' });
  }
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({ utente: serializzaUtente(req.user) });
});

module.exports = router;
