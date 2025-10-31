const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const connectMongo = require('./config/mongo');

const reactRoutes = require('./routes/react');
const dsaRoutes = require('./routes/Dsa.routes');

const app = express();


app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.use('/api/react', reactRoutes);
app.use('/api/dsa', dsaRoutes);

const PORT = process.env.PORT || 4000;

connectMongo().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to connect to MongoDB', err);
  process.exit(1);
});
