const { Router } = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

module.exports = (db, secret) => {
  const router = Router();

  router.post('/register', async (req, res) => {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || !email.includes('@') ||
        typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Informe um e-mail válido e senha com 6+ caracteres' });
    }
    const hash = await bcrypt.hash(password, 10);
    try {
      const result = db.prepare('INSERT INTO users (email, password) VALUES (?, ?)')
        .run(email.toLowerCase(), hash);
      res.status(201).json({ id: Number(result.lastInsertRowid), email: email.toLowerCase() });
    } catch (err) {
      if (!err.message.includes('UNIQUE')) throw err;
      res.status(409).json({ error: 'E-mail já cadastrado' });
    }
  });

  router.post('/login', async (req, res) => {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'Informe e-mail e senha' });
    }
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }
    res.json({ token: jwt.sign({ sub: user.id }, secret, { expiresIn: '1h' }) });
  });

  return router;
};
