const { createApp } = require('./app');
const { createDb } = require('./db');

const { PORT = 3000, JWT_SECRET, DB_PATH = 'database.sqlite' } = process.env;

if (!JWT_SECRET) {
  console.error('Defina a variável de ambiente JWT_SECRET');
  process.exit(1);
}

createApp(createDb(DB_PATH), JWT_SECRET)
  .listen(PORT, () => console.log(`API em http://localhost:${PORT}`));
