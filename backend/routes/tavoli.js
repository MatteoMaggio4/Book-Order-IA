const express = require('express');
const Ordine = require('../models/Ordine');
const Tavolo = require('../models/Tavolo');
const { requireAuth } = require('../middleware/auth');
const {
  ACTIVE_ORDER_STATES,
  countOrdiniAttiviByTavolo,
  findTavoloByNumero,
  isLocalDataMode,
  listTavoli,
  updateTavolo,
} = require('../data/store');

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const tavoli = isLocalDataMode() ? await listTavoli() : await Tavolo.find().sort({ id_tavolo: 1 });
    return res.json({ tavoli });
  } catch (errore) {
    return res.status(500).json({ message: 'Errore nel caricamento dei tavoli' });
  }
});

router.post('/prenota', requireAuth, async (req, res) => {
  try {
    const { id_tavolo } = req.body;
    const tavolo = isLocalDataMode() ? await findTavoloByNumero(id_tavolo) : await Tavolo.findOne({ id_tavolo });

    if (!tavolo) {
      return res.status(404).json({ message: 'Tavolo non trovato' });
    }

    if (tavolo.stato !== 'libero') {
      return res.status(400).json({ message: 'Tavolo gia occupato o non disponibile' });
    }

    const ordineAttivo = isLocalDataMode()
      ? (await countOrdiniAttiviByTavolo(id_tavolo)) > 0
      : await Ordine.exists({ id_tavolo, stato: { $in: ACTIVE_ORDER_STATES } });

    if (ordineAttivo) {
      return res.status(409).json({ message: 'Tavolo gia collegato a una comanda attiva' });
    }

    const tavoloAggiornato = isLocalDataMode()
      ? await updateTavolo(id_tavolo, { stato: 'occupato' })
      : await (async () => {
          tavolo.stato = 'occupato';
          return tavolo.save();
        })();

    return res.json({ message: 'Tavolo prenotato con successo', tavolo: tavoloAggiornato || tavolo });
  } catch (errore) {
    return res.status(500).json({ message: 'Errore durante la prenotazione del tavolo' });
  }
});

module.exports = router;
