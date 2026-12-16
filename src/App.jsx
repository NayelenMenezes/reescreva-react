import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Turmas from './pages/Turmas';
import Indicacao from './pages/Indicacao';
import AuthProvider from './context/AuthProvider';
import RotaProtegida from './components/RotaProtegida';
import AdminLayout from './pages/admin/AdminLayout';
import AdminIndicacoes from './pages/admin/AdminIndicacoes';
import AdminTurmas from './pages/admin/AdminTurmas';
// Usuarios.jsx / TabelaUsuarios.jsx ficam guardados para uma futura aba de usuários.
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
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home/>} />
          <Route path="/login" element={<Login/>} />
          <Route path="/turmas" element={<Turmas/>} />
          <Route path="/indicar" element={<Indicacao/>} />

          <Route element={<RotaProtegida/>}>
            <Route path="/admin" element={<AdminLayout/>}>
              <Route index element={<Navigate to="indicacoes" replace/>} />
              <Route path="indicacoes" element={<AdminIndicacoes/>} />
              <Route path="turmas" element={<AdminTurmas/>} />
            </Route>
          </Route>
          <Route path="/usuarios" element={<Navigate to="/admin" replace/>} />

          <Route path="/em-breve" element={<EmBreve/>} />
          <Route path="*" element={<EmBreve/>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}