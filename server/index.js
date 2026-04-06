const express = require('express');
const app = express();
const PORT = 3001;

app.use(express.json());

const feedbacks = [];
let nextId = 1;

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/feedback', (req, res) => {
  res.json(feedbacks);
});

app.get('/api/feedback/:id', (req, res) => {
  const item = feedbacks.find((f) => f.id === Number(req.params.id));
  if (!item) return res.status(404).json({ error: 'Feedback not found' });
  res.json(item);
});

app.post('/api/feedback', (req, res) => {
  const { name, rating, comment } = req.body;
  const errors = [];
  if (!name || typeof name !== 'string' || !name.trim()) {
    errors.push('name is required');
  }
  if (rating === undefined || rating === null) {
    errors.push('rating is required');
  } else if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.push('rating must be an integer between 1 and 5');
  }
  if (errors.length) return res.status(400).json({ errors });

  const feedback = {
    id: nextId++,
    name: name.trim(),
    rating,
    comment: comment ? String(comment).trim() : '',
    createdAt: new Date().toISOString(),
  };
  feedbacks.push(feedback);
  res.status(201).json(feedback);
});

app.delete('/api/feedback/:id', (req, res) => {
  const idx = feedbacks.findIndex((f) => f.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Feedback not found' });
  const [removed] = feedbacks.splice(idx, 1);
  res.json(removed);
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = { app, feedbacks };
