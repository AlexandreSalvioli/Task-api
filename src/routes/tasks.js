const { Router } = require('express');

const format = (task) => ({ id: task.id, title: task.title, done: Boolean(task.done) });
const validTitle = (title) => typeof title === 'string' && title.trim().length > 0;

module.exports = (db) => {
  const router = Router();
  const find = (id, userId) =>
    db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(id, userId);

  router.get('/', (req, res) => {
    const tasks = db.prepare('SELECT * FROM tasks WHERE user_id = ? ORDER BY id').all(req.userId);
    res.json(tasks.map(format));
  });

  router.post('/', (req, res) => {
    const { title } = req.body || {};
    if (!validTitle(title)) return res.status(400).json({ error: 'Título obrigatório' });
    const { lastInsertRowid } = db.prepare('INSERT INTO tasks (user_id, title) VALUES (?, ?)')
      .run(req.userId, title.trim());
    res.status(201).json(format(find(lastInsertRowid, req.userId)));
  });

  router.patch('/:id', (req, res) => {
    const task = find(req.params.id, req.userId);
    if (!task) return res.status(404).json({ error: 'Tarefa não encontrada' });
    const { title = task.title, done = Boolean(task.done) } = req.body || {};
    if (!validTitle(title) || typeof done !== 'boolean') {
      return res.status(400).json({ error: 'Dados inválidos' });
    }
    db.prepare('UPDATE tasks SET title = ?, done = ? WHERE id = ?')
      .run(title.trim(), Number(done), task.id);
    res.json(format(find(task.id, req.userId)));
  });

  router.delete('/:id', (req, res) => {
    const { changes } = db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?')
      .run(req.params.id, req.userId);
    if (!changes) return res.status(404).json({ error: 'Tarefa não encontrada' });
    res.status(204).end();
  });

  return router;
};
