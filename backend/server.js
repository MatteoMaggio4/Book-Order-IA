const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

const authRoutes = require('./routes/auth');
const menuRoutes = require('./routes/menu');
const tavoliRoutes = require('./routes/tavoli');
const ordiniRoutes = require('./routes/ordini');
const { menuSeed, seedDatabase, tavoliSeed } = require('./data/seed');
const { ensureLocalStore, setDataMode } = require('./data/store');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_CONNECT_TIMEOUT_MS = Number(process.env.MONGO_CONNECT_TIMEOUT_MS || 12000);
const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error('Origine non consentita da CORS'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.json({
    message: 'Book&Order API accesa',
    routes: ['/api/auth', '/api/menu', '/api/tavoli', '/api/ordini'],
  });
});

app.get('/health', (req, res) => {
  res.json({
    ok: true,
    mode: process.env.DATA_MODE_RUNTIME || 'booting',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/tavoli', tavoliRoutes);
app.use('/api/ordini', ordiniRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Rotta non trovata' });
});

app.use((errore, req, res, next) => {
  console.error(errore);
  res.status(500).json({ message: 'Errore inatteso del server' });
});

async function startServer(mode) {
  process.env.DATA_MODE_RUNTIME = mode;
  app.listen(PORT, () => {
    console.log(`Server Book&Order in ascolto sulla porta ${PORT} in modalita ${mode}.`);
  });
}

async function bootstrap() {
  const shouldUseLocalOnly = String(process.env.DATA_MODE || '').toLowerCase() === 'local';

  if (shouldUseLocalOnly || !process.env.MONGO_URI) {
    setDataMode('local');
    await ensureLocalStore(menuSeed, tavoliSeed);
    console.log('Avvio in modalita locale persistente.');
    await startServer('local');
    return;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: MONGO_CONNECT_TIMEOUT_MS,
    });
    setDataMode('mongo');
    await seedDatabase();
    console.log('Connesso al database MongoDB con successo.');
    await startServer('mongo');
  } catch (errore) {
    console.error('Errore di connessione al database, passo al fallback locale:', errore.message);
    setDataMode('local');
    await ensureLocalStore(menuSeed, tavoliSeed);
    await startServer('local');
  }
}

bootstrap().catch((errore) => {
  console.error('Errore fatale in bootstrap:', errore.message);
  process.exit(1);
});
