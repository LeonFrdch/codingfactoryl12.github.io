const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const app = require('../server');

test('GET /api/session returns 401 without a session', async () => {
  const response = await request(app).get('/api/session');
  assert.equal(response.status, 401);
});

test('POST /api/login authenticates a known user', async () => {
  const response = await request(app)
    .post('/api/login')
    .send({ username: 'admin', password: 'admin123' });

  assert.equal(response.status, 200);
  assert.equal(response.body.user.username, 'admin');
  assert.equal(response.body.user.role, 'admin');
});

test('POST /api/register creates a hashed user and logs them in', async () => {
  const username = `hashuser_${Date.now()}`;
  const response = await request(app)
    .post('/api/register')
    .send({ username, password: 'hashpass123' });

  assert.equal(response.status, 201);
  assert.equal(response.body.user.username, username);
  assert.equal(response.body.user.role, 'customer');
});

test('GET /dashboard redirects anonymous users to /login', async () => {
  const response = await request(app).get('/dashboard');
  assert.equal(response.status, 302);
  assert.equal(response.headers.location, '/login');
});
