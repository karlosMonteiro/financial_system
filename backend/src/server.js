require('dotenv').config();
require('express-async-errors');

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');

const { connectDB } = require('./config/db');
const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/products.routes');
const listRoutes = require('./routes/lists.routes');

const PORT = process.env.PORT || 7050;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:7052';

const app = express();

app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: CORS_ORIGIN,
    credentials: true,
  })
);

// Healthcheck
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'financeiro-api', ts: new Date().toISOString() });
});

// Rotas da API
app.use('/api/auth', authRoutes);        // registro e login
app.use('/api/products', productRoutes); // CRUD básico/listagem de produtos do usuário
app.use('/api/lists', listRoutes);       // criação/listagem/edição de listas de compras

// 404 handler
app.use((req, res, _next) => {
  res.status(404).json({ error: 'Not Found', path: req.originalUrl });
});

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  });
});

// Inicialização
(async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`API ouvindo em http://0.0.0.0:${PORT}`);
    });
  } catch (err) {
    console.error('Falha ao iniciar servidor:', err);
    process.exit(1);
  }
})();
