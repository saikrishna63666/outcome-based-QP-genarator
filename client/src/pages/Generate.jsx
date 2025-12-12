import React, { useMemo, useState } from 'react';
import { api } from '../api';
import { exportElementToPDF } from '../utils/pdf';

export default function Generate() {
  const [header, setHeader] = useState({
    institute: '',
    courseCode: '',
    semester: '',
    examTime: '2 Hours',
    maxMarks: 50,
  });
  const [randomSeed, setRandomSeed] = useState('');
  const [paper, setPaper] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const totals = useMemo(() => {
    if (!paper) return { total: 0 };
    return { total: paper.totalMarks };
  }, [paper]);

  const onHeaderChange = (e) => {
    const { name, value } = e.target;
    setHeader((h) => ({ ...h, [name]: value }));
  };

  const generate = async () => {
    setLoading(true);
    setError('');
    try {
      const payload = { header, randomSeed: randomSeed ? Number(randomSeed) : undefined };
      const res = await api.post('/api/generate', payload);
      setPaper(res.data);
    } catch (err) {
      setPaper(null);
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  const exportPDF = async () => {
    try {
      await exportElementToPDF('paper-preview', 'question-paper.pdf');
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div className="page">
      <h2 className="section-title">Generate Question Paper</h2>

      <div className="form" style={{ maxWidth: 800 }}>
        <div className="row">
          <label>
            <div>Institute</div>
            <input name="institute" value={header.institute} onChange={onHeaderChange} />
          </label>
          <label>
            <div>Course Code</div>
            <input name="courseCode" value={header.courseCode} onChange={onHeaderChange} />
          </label>
          <label>
            <div>Semester</div>
            <input name="semester" value={header.semester} onChange={onHeaderChange} />
          </label>
          <label>
            <div>Exam Time</div>
            <input name="examTime" value={header.examTime} onChange={onHeaderChange} />
          </label>
          <label>
            <div>Max Marks</div>
            <input name="maxMarks" value={header.maxMarks} onChange={onHeaderChange} readOnly />
          </label>
          <label>
            <div>Random Seed (optional)</div>
            <input name="seed" value={randomSeed} onChange={(e) => setRandomSeed(e.target.value)} placeholder="e.g., 123" />
          </label>
        </div>
        <div>
          <button className="btn btn-primary" onClick={generate} disabled={loading}>Generate</button>
        </div>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 12 }}>{error}</div>}

      {paper && (
        <div>
          <div className="toolbar" style={{ justifyContent: 'flex-end' }}>
            <button className="btn" onClick={exportPDF}>Download PDF</button>
          </div>
          <div id="paper-preview" className="paper">
            <div className="paper-header">
              <div style={{ fontSize: 18, fontWeight: 700 }}>{paper.header.institute || 'Institute'}</div>
              <div>
                Course Code: {paper.header.courseCode || '—'} | Semester: {paper.header.semester || '—'}
              </div>
              <div>
                Time: {paper.header.examTime || '—'} | Max Marks: {paper.header.maxMarks}
              </div>
            </div>

            {paper.sections.map((sec, idx) => (
              <div key={sec.co} className="paper-section">
                <div style={{ fontWeight: 600, marginBottom: 8 }}>{idx + 1}. {sec.co} (10 Marks)</div>
                <ol style={{ marginLeft: 18 }}>
                  {sec.questions.map((q) => (
                    <li key={q.id} style={{ marginBottom: 6 }}>
                      <div>{q.text}</div>
                      <div className="paper-meta">Marks: {q.marks} | Bloom: {q.bloom}</div>
                    </li>
                  ))}
                </ol>
              </div>
            ))}

            <div style={{ textAlign: 'right', marginTop: 12, fontWeight: 600 }}>Total: {totals.total} Marks</div>
          </div>
        </div>
      )}
    </div>
  );
}
