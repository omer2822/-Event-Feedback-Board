const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { app, feedbacks } = require('./index');

beforeEach(() => {
  feedbacks.length = 0;
});

describe('GET /api/health', () => {
  it('returns ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });
});

describe('POST /api/feedback', () => {
  it('creates feedback with valid data', async () => {
    const res = await request(app)
      .post('/api/feedback')
      .send({ name: 'Alice', rating: 5, comment: 'Loved it' });

    assert.equal(res.status, 201);
    assert.equal(res.body.name, 'Alice');
    assert.equal(res.body.rating, 5);
    assert.equal(res.body.comment, 'Loved it');
    assert.ok(res.body.id);
    assert.ok(res.body.createdAt);
  });

  it('creates feedback without optional comment', async () => {
    const res = await request(app)
      .post('/api/feedback')
      .send({ name: 'Bob', rating: 3 });

    assert.equal(res.status, 201);
    assert.equal(res.body.comment, '');
  });

  it('rejects missing name', async () => {
    const res = await request(app)
      .post('/api/feedback')
      .send({ rating: 3 });

    assert.equal(res.status, 400);
    assert.ok(res.body.errors.includes('name is required'));
  });

  it('rejects missing rating', async () => {
    const res = await request(app)
      .post('/api/feedback')
      .send({ name: 'Alice' });

    assert.equal(res.status, 400);
    assert.ok(res.body.errors.includes('rating is required'));
  });

  it('rejects rating below 1', async () => {
    const res = await request(app)
      .post('/api/feedback')
      .send({ name: 'Alice', rating: 0 });

    assert.equal(res.status, 400);
    assert.ok(res.body.errors.some((e) => e.includes('between 1 and 5')));
  });

  it('rejects rating above 5', async () => {
    const res = await request(app)
      .post('/api/feedback')
      .send({ name: 'Alice', rating: 6 });

    assert.equal(res.status, 400);
    assert.ok(res.body.errors.some((e) => e.includes('between 1 and 5')));
  });

  it('rejects non-integer rating', async () => {
    const res = await request(app)
      .post('/api/feedback')
      .send({ name: 'Alice', rating: 3.5 });

    assert.equal(res.status, 400);
    assert.ok(res.body.errors.some((e) => e.includes('between 1 and 5')));
  });

  it('reports multiple errors at once', async () => {
    const res = await request(app)
      .post('/api/feedback')
      .send({});

    assert.equal(res.status, 400);
    assert.equal(res.body.errors.length, 2);
  });
});

describe('GET /api/feedback', () => {
  it('returns empty array initially', async () => {
    const res = await request(app).get('/api/feedback');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, []);
  });

  it('returns all feedback', async () => {
    await request(app).post('/api/feedback').send({ name: 'A', rating: 1 });
    await request(app).post('/api/feedback').send({ name: 'B', rating: 2 });

    const res = await request(app).get('/api/feedback');
    assert.equal(res.body.length, 2);
  });
});

describe('GET /api/feedback/:id', () => {
  it('returns feedback by id', async () => {
    const created = await request(app)
      .post('/api/feedback')
      .send({ name: 'Alice', rating: 4 });

    const res = await request(app).get(`/api/feedback/${created.body.id}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.name, 'Alice');
  });

  it('returns 404 for unknown id', async () => {
    const res = await request(app).get('/api/feedback/999');
    assert.equal(res.status, 404);
    assert.equal(res.body.error, 'Feedback not found');
  });
});

describe('DELETE /api/feedback/:id', () => {
  it('deletes and returns the feedback', async () => {
    const created = await request(app)
      .post('/api/feedback')
      .send({ name: 'Alice', rating: 4 });

    const res = await request(app).delete(`/api/feedback/${created.body.id}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.name, 'Alice');

    const list = await request(app).get('/api/feedback');
    assert.equal(list.body.length, 0);
  });

  it('returns 404 for unknown id', async () => {
    const res = await request(app).delete('/api/feedback/999');
    assert.equal(res.status, 404);
  });
});
