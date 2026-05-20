const express = require('express');
const mongoose = require('mongoose');
const Ordine = require('../models/Ordine');
const Piatto = require('../models/Piatto');
const Tavolo = require('../models/Tavolo');
const { requireAuth, requireRole } = require('../middleware/auth');
const {
  ACTIVE_ORDER_STATES,
  countOrdiniAttiviByTavolo,
  createOrdine: createLocalOrdine,
  deleteOrdine: deleteLocalOrdine,
  deleteOrdiniByTavolo,
  findOrdineAttivoByTavolo,
  findPiattiByIds,
  findTavoloByNumero,
  isLocalDataMode,
  listOrdini,
  listOrdiniByUtente,
  listTavoli,
  updateOrdineStatus: updateLocalOrdineStatus,
  updateTavolo,
} = require('../data/store');

const router = express.Router();
const statiAttivi = ACTIVE_ORDER_STATES;

function parseItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return [];
  }

  return items
    .map((item) => ({
      menuId: String(item.menuId || item.piatto || item._id || ''),
      quantity: Math.max(1, Number(item.quantity || 1)),
    }))
    .filter((item) => (isLocalDataMode() ? item.menuId.length > 0 : mongoose.Types.ObjectId.isValid(item.menuId)));
}

async function aggiornaStatoTavolo(id_tavolo) {
  const ordiniAttivi = isLocalDataMode()
    ? await countOrdiniAttiviByTavolo(id_tavolo)
    : await Ordine.countDocuments({ id_tavolo, stato: { $in: statiAttivi } });
  const prossimoStato = ordiniAttivi > 0 ? 'occupato' : 'libero';
  if (isLocalDataMode()) {
    await updateTavolo(id_tavolo, { stato: prossimoStato });
    return;
  }

  await Tavolo.findOneAndUpdate({ id_tavolo }, { stato: prossimoStato });
}

router.post('/', requireAuth, requireRole('utente'), async (req, res) => {
  try {
    const id_tavolo = Number(req.body.id_tavolo);
    const note = req.body.note || '';
    const items = parseItems(req.body.items);

    if (!id_tavolo || items.length === 0) {
      return res.status(400).json({ message: 'Scegli un tavolo e almeno un panino' });
    }

    const tavolo = isLocalDataMode() ? await findTavoloByNumero(id_tavolo) : await Tavolo.findOne({ id_tavolo });

    if (!tavolo) {
      return res.status(404).json({ message: 'Tavolo non trovato' });
    }

    if (tavolo.stato === 'servizio') {
      return res.status(409).json({ message: 'Tavolo momentaneamente fuori servizio' });
    }

    const ordineAttivo = isLocalDataMode()
      ? await findOrdineAttivoByTavolo(id_tavolo)
      : await Ordine.findOne({ id_tavolo, stato: { $in: statiAttivi } }).select('utente');

    if (ordineAttivo && String(ordineAttivo.utente) !== String(req.user._id)) {
      return res.status(409).json({ message: "Tavolo gia occupato da un'altra comanda" });
    }

    const menuIds = items.map((item) => item.menuId);
    const piatti = isLocalDataMode()
      ? await findPiattiByIds(menuIds)
      : await Piatto.find({ _id: { $in: menuIds }, active: true });
    const piattiById = new Map(piatti.map((piatto) => [String(piatto._id), piatto]));

    const righe = items
      .map((item) => {
        const piatto = piattiById.get(item.menuId);

        if (!piatto) {
          return null;
        }

        return {
          piatto: piatto._id,
          name: piatto.name,
          price: piatto.price,
          quantity: item.quantity,
          image: piatto.image,
        };
      })
      .filter(Boolean);

    if (righe.length === 0) {
      return res.status(400).json({ message: 'I piatti selezionati non sono disponibili' });
    }

    const total = righe.reduce((somma, riga) => somma + riga.price * riga.quantity, 0);

    const ordinePayload = {
      utente: req.user._id,
      userName: req.user.name,
      id_tavolo,
      piatti: righe,
      note,
      total,
    };
    const ordine = isLocalDataMode() ? await createLocalOrdine(ordinePayload) : await Ordine.create(ordinePayload);

    if (isLocalDataMode()) {
      await updateTavolo(id_tavolo, { stato: 'occupato' });
    } else {
      await Tavolo.findOneAndUpdate({ id_tavolo }, { stato: 'occupato' });
    }

    return res.status(201).json({ message: 'Ordine inviato', ordine });
  } catch (errore) {
    return res.status(500).json({ message: "Errore durante la creazione dell'ordine" });
  }
});

router.get('/me', requireAuth, requireRole('utente'), async (req, res) => {
  try {
    const ordini = isLocalDataMode()
      ? await listOrdiniByUtente(req.user._id)
      : await Ordine.find({ utente: req.user._id }).sort({ createdAt: -1 });
    return res.json({ ordini });
  } catch (errore) {
    return res.status(500).json({ message: 'Errore nel caricamento dei tuoi ordini' });
  }
});

router.get('/tables', requireAuth, requireRole('cameriere'), async (req, res) => {
  try {
    const [tavoli, ordini] = isLocalDataMode()
      ? await Promise.all([listTavoli(), listOrdini()])
      : await Promise.all([
          Tavolo.find().sort({ id_tavolo: 1 }),
          Ordine.find().sort({ createdAt: -1 }),
        ]);

    const ordiniByTable = ordini.reduce((mappa, ordine) => {
      const key = String(ordine.id_tavolo);
      if (!mappa[key]) {
        mappa[key] = [];
      }
      mappa[key].push(ordine);
      return mappa;
    }, {});

    return res.json({
      tavoli: tavoli.map((tavolo) => ({
        ...(typeof tavolo.toObject === 'function' ? tavolo.toObject() : tavolo),
        ordini: ordiniByTable[String(tavolo.id_tavolo)] || [],
      })),
    });
  } catch (errore) {
    return res.status(500).json({ message: 'Errore nel caricamento della sala' });
  }
});

router.patch('/:id/status', requireAuth, requireRole('cameriere'), async (req, res) => {
  try {
    const { stato } = req.body;
    const statiConsentiti = ['inviato', 'in_preparazione', 'servito', 'annullato'];

    if (!statiConsentiti.includes(stato)) {
      return res.status(400).json({ message: 'Stato ordine non valido' });
    }

    const ordine = isLocalDataMode()
      ? await updateLocalOrdineStatus(req.params.id, stato)
      : await Ordine.findByIdAndUpdate(req.params.id, { stato }, { new: true });

    if (!ordine) {
      return res.status(404).json({ message: 'Ordine non trovato' });
    }

    await aggiornaStatoTavolo(ordine.id_tavolo);

    return res.json({ message: 'Ordine aggiornato', ordine });
  } catch (errore) {
    return res.status(500).json({ message: "Errore durante l'aggiornamento dell'ordine" });
  }
});

router.delete('/:id', requireAuth, requireRole('cameriere'), async (req, res) => {
  try {
    const ordine = isLocalDataMode() ? await deleteLocalOrdine(req.params.id) : await Ordine.findByIdAndDelete(req.params.id);

    if (!ordine) {
      return res.status(404).json({ message: 'Ordine non trovato' });
    }

    await aggiornaStatoTavolo(ordine.id_tavolo);

    return res.json({ message: 'Ordine rimosso dal tavolo' });
  } catch (errore) {
    return res.status(500).json({ message: "Errore durante la rimozione dell'ordine" });
  }
});

router.delete('/table/:id_tavolo', requireAuth, requireRole('cameriere'), async (req, res) => {
  try {
    const id_tavolo = Number(req.params.id_tavolo);

    if (!id_tavolo) {
      return res.status(400).json({ message: 'Tavolo non valido' });
    }

    const removed = isLocalDataMode()
      ? await deleteOrdiniByTavolo(id_tavolo)
      : await Ordine.deleteMany({ id_tavolo }).then((result) => result.deletedCount);

    if (isLocalDataMode()) {
      await updateTavolo(id_tavolo, { stato: 'libero' });
    } else {
      await Tavolo.findOneAndUpdate({ id_tavolo }, { stato: 'libero' });
    }

    return res.json({
      message: 'Tavolo liberato',
      removed,
    });
  } catch (errore) {
    return res.status(500).json({ message: 'Errore durante la liberazione del tavolo' });
  }
});

module.exports = router;
