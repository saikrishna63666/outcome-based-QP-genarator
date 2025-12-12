import React, { useState } from 'react';
import { api } from '../api';

const coOptions = ['CO1', 'CO2', 'CO3', 'CO4', 'CO5'];
const bloomOptions = ['Knowledge', 'Understanding', 'Application', 'Analysis', 'Evaluation', 'Creation'];
const marksOptions = [2, 5, 10];

export default function AddQuestion() {
  const [form, setForm] = useState({ text: '', co: 'CO1', bloom: 'Knowledge', marks: 2 });
  const [status, setStatus] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: name === 'marks' ? Number(value) : value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setStatus('');
    try {
      const res = await api.post('/api/questions', form);
      if (res.data?._id) setStatus('Saved');
      setForm({ text: '', co: 'CO1', bloom: 'Knowledge', marks: 2 });
    } catch (err) {
      setStatus(err.response?.data?.error || err.message);
    }
  };

  return (
    <div className="page">
      <h2 className="section-title">Add Question</h2>
      <form onSubmit={submit} className="form">
        <label>
          <div>Question Text</div>
          <textarea name="text" value={form.text} onChange={handleChange} required rows={3} />
        </label>
        <div className="row">
          <label>
            <div>CO</div>
            <select name="co" value={form.co} onChange={handleChange}>
              {coOptions.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            <div>Bloom Level</div>
            <select name="bloom" value={form.bloom} onChange={handleChange}>
              {bloomOptions.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </label>
          <label>
            <div>Marks</div>
            <select name="marks" value={form.marks} onChange={handleChange}>
              {marksOptions.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </label>
        </div>
        <button type="submit">Save</button>
      </form>
      {status && <div style={{ marginTop: 8, color: status === 'Saved' ? 'green' : 'crimson' }}>{status}</div>}
    </div>
  );
}
