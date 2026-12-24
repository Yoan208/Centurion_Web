const express = require('express');
const { MongoClient } = require('mongodb');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) { console.error('❌ Falta MONGODB_URI'); process.exit(1); }

app.use(cors());
app.use(express.static('public'));

let db;

async function connectDB() {
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  db = client.db('lentech');
  console.log('✅ Centurion conectado a MongoDB (lentech)');
}

// Búsqueda
app.get('/api/search', async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const collection = db.collection('centurion_models');
    const filter = q ? { name: { $regex: q, $options: 'i' } } : {};
    const results = await collection.find(filter).limit(200).toArray();
    res.json({ results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error de búsqueda' });
  }
});

// Estado y última actualización
app.get('/api/status', async (req, res) => {
  try {
    const meta = await db.collection('centurion_meta').findOne({ key: 'last_update' });
    res.json({
      online: true,
      lastUpdate: meta?.updatedAt || null,
      count: meta?.count || 0
    });
  } catch (err) {
    res.json({ online: false, lastUpdate: null, count: 0 });
  }
});

// "Actualizar": vuelve a consultar los últimos datos de la base de datos
app.get('/api/refresh', async (req, res) => {
  try {
    const results = await db.collection('centurion_models').find({}).limit(500).toArray();
    const meta = await db.collection('centurion_meta').findOne({ key: 'last_update' });
    res.json({
      results,
      lastUpdate: meta?.updatedAt || null,
      count: results.length
    });
  } catch (err) {
    res.status(500).json({ error: 'Error al actualizar' });
  }
});

connectDB().then(() => {
  app.listen(PORT, '0.0.0.0', () => console.log(`🟢 Centurion web en puerto ${PORT}`));
});