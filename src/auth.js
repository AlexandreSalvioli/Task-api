const jwt = require('jsonwebtoken');

function requireAuth(secret) {
  return (req, res, next) => {
    const [type, token] = (req.headers.authorization || '').split(' ');
    if (type !== 'Bearer' || !token) {
      return res.status(401).json({ error: 'Token não informado' });
    }
    try {
      req.userId = jwt.verify(token, secret).sub;
      next();
    } catch {
      res.status(401).json({ error: 'Token inválido' });
    }
  };
}

module.exports = { requireAuth };
