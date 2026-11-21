import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Usuarios from './pages/Usuarios';
import './App.css';

function EmBreve() {
  return (
    <div style={{ textAlign: 'center', padding: '80px 20px' }}>
      <h2>Página em desenvolvimento</h2>
      <p style={{ margin: '15px 0 25px' }}>
        Esta funcionalidade estará disponível nas próximas etapas do projeto Reescreva.
      </p>
      <Link className="btn-card" to="/">
        Voltar para a Home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home/>} />
        <Route path="/login" element={<Login/>} />
        <Route path="/usuarios" element={<Usuarios/>} />
        <Route path="/em-breve" element={<EmBreve/>} />
      </Routes>
    </BrowserRouter>
  );
}