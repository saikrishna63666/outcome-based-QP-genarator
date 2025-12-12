import React, { useEffect, useState } from 'react';
import { api } from '../api';

const coOptions = ['CO1', 'CO2', 'CO3', 'CO4', 'CO5'];
const bloomOptions = ['Knowledge', 'Understanding', 'Application', 'Analysis', 'Evaluation', 'Creation'];
const marksOptions = [2, 5, 10];

export default function QuestionBank() {
  const [filters, setFilters] = useState({ co: '', bloom: '', marks: '', q: '' });
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(false);

  const load = async (page = 1) => {
    setLoading(true);
    try {
      const params = { ...filters, page, limit: 20 };
      Object.keys(params).forEach((k) => params[k] === '' && delete params[k]);
      const res = await api.get('/api/questions', { params });
      setData(res.data);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((f) => ({ ...f, [name]: value }));
  };

  const applyFilters = () => load(1);

  const remove = async (id) => {
    if (!confirm('Delete this question?')) return;
    try {
      await api.delete(`/api/questions/${id}`);
      load(data.page);
    } catch (err) {
      alert(err.response?.data?.error || err.message);
    }
  };

  return (
    <div className="page">
      <h2 className="section-title">Question Bank</h2>

      <div className="toolbar">
        <input name="q" placeholder="Search text" value={filters.q} onChange={onFilterChange} />
        <select name="co" value={filters.co} onChange={onFilterChange}>
          <option value="">All COs</option>
          {coOptions.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select name="bloom" value={filters.bloom} onChange={onFilterChange}>
          <option value="">All Bloom</option>
          {bloomOptions.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
        <select name="marks" value={filters.marks} onChange={onFilterChange}>
          <option value="">All Marks</option>
          {marksOptions.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <button className="btn btn-primary" onClick={applyFilters} disabled={loading}>Apply</button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Text</th>
              <th>CO</th>
              <th>Bloom</th>
              <th>Marks</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((q) => (
              <tr key={q._id}>
                <td style={{ maxWidth: 600 }}>{q.text}</td>
                <td>{q.co}</td>
                <td>{q.bloom}</td>
                <td>{q.marks}</td>
                <td>
                  <button className="btn btn-danger" onClick={() => remove(q._id)}>Delete</button>
                </td>
              </tr>
            ))}
            {data.items.length === 0 && (
              <tr>
                <td colSpan={5}>
                  <div className="alert {loading ? '' : 'alert-success'}" style={{ textAlign: 'center' }}>
                    {loading ? 'Loading...' : 'No questions'}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="toolbar" style={{ marginTop: 8 }}>
        <button className="btn" disabled={data.page <= 1} onClick={() => load(data.page - 1)}>Prev</button>
        <div>Page {data.page} / {data.pages}</div>
        <button className="btn" disabled={data.page >= data.pages} onClick={() => load(data.page + 1)}>Next</button>
      </div>
    </div>
  );
}
