const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');

const STORE_FILE = path.join(__dirname, 'runtime-store.json');
const ACTIVE_ORDER_STATES = ['inviato', 'in_preparazione'];

let dataMode = 'mongo';
let localState = null;
let writeQueue = Promise.resolve();

function setDataMode(mode) {
  dataMode = mode === 'local' ? 'local' : 'mongo';
}

function isLocalDataMode() {
  return dataMode === 'local';
}

function nowIso() {
  return new Date().toISOString();
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function createMenuRecord(piatto) {
  const now = nowIso();
  return {
    _id: piatto._id || `piatto-${randomUUID()}`,
    active: true,
    createdAt: now,
    updatedAt: now,
    ...piatto,
  };
}

function matchesSeedEntry(existing, seedEntry) {
  if (seedEntry.seedKey && existing.seedKey === seedEntry.seedKey) {
    return true;
  }

  if (Array.isArray(seedEntry.legacyNames) && seedEntry.legacyNames.includes(existing.name)) {
    return true;
  }

  return existing.name === seedEntry.name;
}

function createTableRecord(tavolo) {
  const now = nowIso();
  return {
    _id: tavolo._id || `tavolo-${randomUUID()}`,
    stato: 'libero',
    createdAt: now,
    updatedAt: now,
    ...tavolo,
  };
}

function buildInitialState(menuSeed, tavoliSeed) {
  return {
    piatti: menuSeed.map(createMenuRecord),
    tavoli: tavoliSeed.map(createTableRecord),
    utenti: [],
    ordini: [],
  };
}

function syncSeedData(menuSeed, tavoliSeed) {
  let changed = false;

  for (const piatto of menuSeed) {
    const existing = localState.piatti.find((entry) => matchesSeedEntry(entry, piatto));
    if (existing) {
      Object.assign(existing, piatto, { active: true, updatedAt: nowIso() });
    } else {
      localState.piatti.push(createMenuRecord(piatto));
    }
    changed = true;
  }

  for (const tavolo of tavoliSeed) {
    const existing = localState.tavoli.find((entry) => entry.id_tavolo === tavolo.id_tavolo);
    if (existing) {
      Object.assign(existing, tavolo, { updatedAt: nowIso() });
    } else {
      localState.tavoli.push(createTableRecord(tavolo));
    }
    changed = true;
  }

  return changed;
}

async function persistLocalState() {
  const payload = JSON.stringify(localState, null, 2);
  writeQueue = writeQueue.then(() => fs.writeFile(STORE_FILE, payload, 'utf8'));
  await writeQueue;
}

async function ensureLocalStore(menuSeed = [], tavoliSeed = []) {
  if (localState) {
    return;
  }

  try {
    const raw = await fs.readFile(STORE_FILE, 'utf8');
    localState = JSON.parse(raw);
  } catch (error) {
    localState = buildInitialState(menuSeed, tavoliSeed);
    await persistLocalState();
    return;
  }

  if (!localState.piatti || !localState.tavoli || !localState.utenti || !localState.ordini) {
    localState = buildInitialState(menuSeed, tavoliSeed);
    await persistLocalState();
    return;
  }

  const changed = syncSeedData(menuSeed, tavoliSeed);
  if (changed) {
    await persistLocalState();
  }
}

function sortByCreatedAtDesc(list) {
  return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

async function listActivePiatti() {
  return clone(localState.piatti.filter((piatto) => piatto.active !== false).sort((a, b) => {
    if (a.category === b.category) {
      return Number(b.price) - Number(a.price);
    }
    return String(a.category).localeCompare(String(b.category));
  }));
}

async function findPiattiByIds(ids) {
  const wanted = new Set(ids);
  return clone(localState.piatti.filter((piatto) => wanted.has(String(piatto._id)) && piatto.active !== false));
}

async function findUtenteByEmail(email) {
  const normalized = String(email).toLowerCase().trim();
  const user = localState.utenti.find((entry) => entry.email === normalized);
  return user ? clone(user) : null;
}

async function findUtenteById(id) {
  const user = localState.utenti.find((entry) => String(entry._id) === String(id));
  return user ? clone(user) : null;
}

async function createUtente(user) {
  const now = nowIso();
  const record = {
    _id: `utente-${randomUUID()}`,
    createdAt: now,
    updatedAt: now,
    ...user,
  };

  localState.utenti.push(record);
  await persistLocalState();
  return clone(record);
}

async function listTavoli() {
  return clone([...localState.tavoli].sort((a, b) => a.id_tavolo - b.id_tavolo));
}

async function findTavoloByNumero(id_tavolo) {
  const tavolo = localState.tavoli.find((entry) => Number(entry.id_tavolo) === Number(id_tavolo));
  return tavolo ? clone(tavolo) : null;
}

async function updateTavolo(id_tavolo, updates) {
  const tavolo = localState.tavoli.find((entry) => Number(entry.id_tavolo) === Number(id_tavolo));
  if (!tavolo) {
    return null;
  }

  Object.assign(tavolo, updates, { updatedAt: nowIso() });
  await persistLocalState();
  return clone(tavolo);
}

async function findOrdineAttivoByTavolo(id_tavolo) {
  const ordine = localState.ordini.find(
    (entry) => Number(entry.id_tavolo) === Number(id_tavolo) && ACTIVE_ORDER_STATES.includes(entry.stato)
  );
  return ordine ? clone(ordine) : null;
}

async function countOrdiniAttiviByTavolo(id_tavolo) {
  return localState.ordini.filter(
    (entry) => Number(entry.id_tavolo) === Number(id_tavolo) && ACTIVE_ORDER_STATES.includes(entry.stato)
  ).length;
}

async function createOrdine(payload) {
  const now = nowIso();
  const ordine = {
    _id: `ordine-${randomUUID()}`,
    id_ordine: `BO-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
    createdAt: now,
    updatedAt: now,
    stato: 'inviato',
    ...payload,
  };

  localState.ordini.push(ordine);
  await persistLocalState();
  return clone(ordine);
}

async function listOrdiniByUtente(utenteId) {
  return clone(sortByCreatedAtDesc(localState.ordini.filter((entry) => String(entry.utente) === String(utenteId))));
}

async function listOrdini() {
  return clone(sortByCreatedAtDesc(localState.ordini));
}

async function updateOrdineStatus(id, stato) {
  const ordine = localState.ordini.find((entry) => String(entry._id) === String(id));
  if (!ordine) {
    return null;
  }

  ordine.stato = stato;
  ordine.updatedAt = nowIso();
  await persistLocalState();
  return clone(ordine);
}

async function deleteOrdine(id) {
  const index = localState.ordini.findIndex((entry) => String(entry._id) === String(id));
  if (index === -1) {
    return null;
  }

  const [removed] = localState.ordini.splice(index, 1);
  await persistLocalState();
  return clone(removed);
}

async function deleteOrdiniByTavolo(id_tavolo) {
  const before = localState.ordini.length;
  localState.ordini = localState.ordini.filter((entry) => Number(entry.id_tavolo) !== Number(id_tavolo));
  const removed = before - localState.ordini.length;
  await persistLocalState();
  return removed;
}

module.exports = {
  ACTIVE_ORDER_STATES,
  createOrdine,
  createUtente,
  countOrdiniAttiviByTavolo,
  deleteOrdine,
  deleteOrdiniByTavolo,
  ensureLocalStore,
  findOrdineAttivoByTavolo,
  findPiattiByIds,
  findTavoloByNumero,
  findUtenteByEmail,
  findUtenteById,
  isLocalDataMode,
  listActivePiatti,
  listOrdini,
  listOrdiniByUtente,
  listTavoli,
  persistLocalState,
  setDataMode,
  updateOrdineStatus,
  updateTavolo,
};
