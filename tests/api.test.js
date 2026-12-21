const test = require('node:test');
const assert = require('node:assert');
const { createApp } = require('../src/app');
const { createDb } = require('../src/db');

test('cadastro, login e CRUD de tarefas', async (t) => {
  const server = createApp(createDb(':memory:'), 'segredo-de-teste').listen(0);
  t.after(() => server.close());
  const base = `http://localhost:${server.address().port}`;

  const call = (method, path, body, token) =>
    fetch(base + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });

  const user = { email: 'ana@exemplo.com', password: '123456' };
  assert.strictEqual((await call('POST', '/auth/register', user)).status, 201);
  assert.strictEqual((await call('POST', '/auth/register', user)).status, 409);
  assert.strictEqual((await call('GET', '/tasks')).status, 401);

  const { token } = await (await call('POST', '/auth/login', user)).json();
  const created = await (await call('POST', '/tasks', { title: 'Estudar' }, token)).json();
  const url = `/tasks/${created.id}`;

  const updated = await (await call('PATCH', url, { done: true }, token)).json();
  assert.strictEqual(updated.done, true);

  const other = { email: 'bia@exemplo.com', password: '123456' };
  await call('POST', '/auth/register', other);
  const second = await (await call('POST', '/auth/login', other)).json();
  assert.strictEqual((await call('DELETE', url, null, second.token)).status, 404);

  assert.strictEqual((await call('DELETE', url, null, token)).status, 204);
});
