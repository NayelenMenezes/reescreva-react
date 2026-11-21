import { Link } from 'react-router-dom';
import UserTable from '../components/TabelaUsuarios';
import './Usuarios.css';

export default function Usuarios() {
  return (
    <div className="admin-page">
      <header className="header-topo">
        <Link to="/" className="logo">
          Reescreva
        </Link>
        <Link to="/" className="btn-logout">
          <i className="bx bx-log-out"></i> Sair
        </Link>
      </header>

      <main className="admin-container">
        <div className="admin-header">
          <h2>Gerenciamento de Usuários</h2>
        </div>

        <UserTable />
      </main>
    </div>
  );
}