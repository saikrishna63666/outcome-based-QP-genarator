import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import AddQuestion from './pages/AddQuestion.jsx';
import QuestionBank from './pages/QuestionBank.jsx';
import Generate from './pages/Generate.jsx';

function Layout({ children }) {
  return (
    <div className="container">
      <header className="header">
        <h1 className="title">OBE Question Paper Builder</h1>
        <nav className="nav">
          <NavLink to="/" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Add Question</NavLink>
          <NavLink to="/bank" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Question Bank</NavLink>
          <NavLink to="/generate" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Generate</NavLink>
        </nav>
      </header>
      {children}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<AddQuestion />} />
          <Route path="/bank" element={<QuestionBank />} />
          <Route path="/generate" element={<Generate />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
