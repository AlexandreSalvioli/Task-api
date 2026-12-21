const express = require('express');
const { requireAuth } = require('./auth');
const userRoutes = require('./routes/users');
const taskRoutes = require('./routes/tasks');

function createApp(db, secret) {
  const app = express();
  app.use(express.json());

  app.use('/auth', userRoutes(db, secret));
  app.use('/tasks', requireAuth(secret), taskRoutes(db));

  app.use((req, res) => res.status(404).json({ error: 'Rota não encontrada' }));
  app.use((err, req, res, next) => {
    const status = err.status || 500;
    if (status === 500) console.error(err);
    res.status(status).json({ error: status === 500 ? 'Erro interno' : 'Requisição inválida' });
  });

  return app;
}

module.exports = { createApp };
