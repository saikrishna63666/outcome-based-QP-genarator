const express = require('express');
const Question = require('../models/Question');

const router = express.Router();

// Create a question
router.post('/', async (req, res) => {
  try {
    const { text, co, bloom, marks } = req.body;
    if (!text || !co || !bloom || !marks) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const q = await Question.create({ text, co, bloom, marks });
    res.status(201).json(q);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List questions with filters and search
router.get('/', async (req, res) => {
  try {
    const { co, bloom, marks, q, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (co) filter.co = co;
    if (bloom) filter.bloom = bloom;
    if (marks) filter.marks = Number(marks);
    if (q) filter.text = { $regex: q, $options: 'i' };

    const skip = (Number(page) - 1) * Number(limit);

    const [items, total] = await Promise.all([
      Question.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Question.countDocuments(filter),
    ]);

    res.json({ items, total, page: Number(page), pages: Math.ceil(total / Number(limit)) || 1 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const item = await Question.findById(id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { text, co, bloom, marks } = req.body;
    const item = await Question.findByIdAndUpdate(
      id,
      { $set: { text, co, bloom, marks } },
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a question
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Question.findByIdAndDelete(id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
