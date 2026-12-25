const express = require('express');
const { MongoClient } = require('mongodb');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

app.use(cors());
app.use(express.static('public'));

let db;

async function connectDB() {
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  db = client.db('centurion'); // nombre de la base de datos
  console.log('✅ Centurion conectado a MongoDB');
}

// Ruta de búsqueda
app.get('/api/search', async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const collection = db.collection('centurion_models');

    // Si no hay query, devuelve todos los modelos
    const filter = q
      ? { name: { $regex: q, $options: 'i' } }
      : {};

    const results = await collection.find(filter).limit(100).toArray();
    res.json({ results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error de búsqueda' });
  }
});

connectDB().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🟢 Centurion web en puerto ${PORT}`);
  });
});