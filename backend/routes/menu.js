const express = require('express');
const Piatto = require('../models/Piatto');
const { isLocalDataMode, listActivePiatti } = require('../data/store');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const piatti = isLocalDataMode()
      ? await listActivePiatti()
      : await Piatto.find({ active: true }).sort({ category: 1, price: -1 });
    return res.json({ piatti });
  } catch (errore) {
    return res.status(500).json({ message: 'Errore nel caricamento del menu' });
  }
});

module.exports = router;
