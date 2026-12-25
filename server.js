const express = require('express');
const { MongoClient } = require('mongodb');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ Falta la variable de entorno MONGODB_URI');
  process.exit(1);
}

app.use(cors());
app.use(express.static('public'));

let db;

async function connectDB() {
  try {
    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    db = client.db('lentech'); // misma base de datos que usa el bot
    console.log('✅ Centurion conectado a MongoDB (lentech)');
  } catch (err) {
    console.error('❌ Error conectando a MongoDB:', err);
    process.exit(1);
  }
}

// Ruta de búsqueda
app.get('/api/search', async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const collection = db.collection('centurion_models');

    const filter = q
      ? { name: { $regex: q, $options: 'i' } }
      : {};

    const results = await collection.find(filter).limit(200).toArray();
    console.log(`🔎 Búsqueda "${q}" → ${results.length} resultados`);
    res.json({ results });
  } catch (err) {
    console.error('❌ Error en búsqueda:', err);
    res.status(500).json({ error: 'Error de búsqueda' });
  }
});

// Ruta de diagnóstico: ver cuántos documentos hay y un ejemplo
app.get('/api/debug', async (req, res) => {
  try {
    const collection = db.collection('centurion_models');
    const count = await collection.countDocuments();
    const sample = await collection.find({}).limit(5).toArray();
    res.json({ count, sample });
  } catch (err) {
    console.error('❌ Error en debug:', err);
    res.status(500).json({ error: 'Error de diagnóstico' });
  }
});

connectDB().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🟢 Centurion web en puerto ${PORT}`);
  });
});