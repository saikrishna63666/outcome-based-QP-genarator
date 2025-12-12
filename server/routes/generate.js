const express = require('express');
const Question = require('../models/Question');

const router = express.Router();

function shuffle(arr, seed) {
  // Simple seeded shuffle (xorshift32)
  let x = seed || Math.floor(Math.random() * 1e9);
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5; x >>>= 0;
    const j = x % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickExact10ForCO(candidates, seed) {
  const byMarks = {
    2: candidates.filter((c) => c.marks === 2),
    5: candidates.filter((c) => c.marks === 5),
    10: candidates.filter((c) => c.marks === 10),
  };
  byMarks[2] = shuffle(byMarks[2], seed + 2);
  byMarks[5] = shuffle(byMarks[5], seed + 5);
  byMarks[10] = shuffle(byMarks[10], seed + 10);

  // 10
  if (byMarks[10].length >= 1) return [byMarks[10][0]];
  // 5 + 5
  if (byMarks[5].length >= 2) return [byMarks[5][0], byMarks[5][1]];
  // 2x5
  if (byMarks[2].length >= 5) return byMarks[2].slice(0, 5);

  const need = [];
  if (byMarks[10].length < 1) need.push('10-mark question');
  if (byMarks[5].length < 2) need.push('two 5-mark questions');
  if (byMarks[2].length < 5) need.push('five 2-mark questions');
  const msg = `Insufficient questions to make 10 marks for this CO. Add ${need.join(' or ')}.`;
  const err = new Error(msg);
  err.code = 'INSUFFICIENT_FOR_CO';
  err.details = {
    counts: { m2: byMarks[2].length, m5: byMarks[5].length, m10: byMarks[10].length },
  };
  throw err;
}

router.post('/', async (req, res) => {
  try {
    const { header = {}, randomSeed } = req.body || {};
    const cos = ['CO1', 'CO2', 'CO3', 'CO4', 'CO5'];

    const result = [];
    let totalMarks = 0;

    for (let i = 0; i < cos.length; i++) {
      const co = cos[i];
      const candidates = await Question.find({ co });
      if (!candidates.length) {
        return res.status(400).json({
          error: `No questions available for ${co}. Please add questions for all COs.`,
        });
      }
      const picked = pickExact10ForCO(candidates, (randomSeed || 0) + i * 97);
      const section = {
        co,
        questions: picked.map((p) => ({ id: p._id, text: p.text, marks: p.marks, bloom: p.bloom })),
        marks: picked.reduce((s, p) => s + p.marks, 0),
      };
      totalMarks += section.marks;
      result.push(section);
    }

    const response = {
      header: {
        institute: header.institute || '',
        courseCode: header.courseCode || '',
        semester: header.semester || '',
        examTime: header.examTime || '',
        maxMarks: 50,
      },
      sections: result,
      totalMarks,
      bloomCoverage: (() => {
        const counts = { Knowledge: 0, Understanding: 0, Application: 0, Analysis: 0, Evaluation: 0, Creation: 0 };
        for (const sec of result) {
          for (const q of sec.questions) counts[q.bloom] = (counts[q.bloom] || 0) + 1;
        }
        return counts;
      })(),
    };

    res.json(response);
  } catch (err) {
    if (err.code === 'INSUFFICIENT_FOR_CO') {
      return res.status(400).json({ error: err.message, details: err.details });
    }
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
