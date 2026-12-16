import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/auth';
import './Admin.css';

const PERFIS = { ADMINISTRADOR: 'Administrador', COORDENADOR: 'Coordenador' };

export default function AdminLayout() {
    const { usuario, sair } = useAuth();
    const navigate = useNavigate();

    function handleSair() {
        // Navega antes de limpar a sessão, senão a rota protegida manda para /login.
        navigate('/', { replace: true });
        sair();
    }

    return (
        <div className="admin-area">
            <header className="admin-topo">
                <Link to="/" className="admin-logo" title="Ver o site">
                    REESCREVA<span>.COM</span>
                </Link>

                <div className="admin-usuario">
                    <div className="admin-usuario-info">
                        <strong>{usuario.nomeCompleto}</strong>
                        <span>{PERFIS[usuario.perfil] ?? usuario.perfil}</span>
                    </div>
                    <button type="button" className="btn-sair" onClick={handleSair}>
                        <i className="bx bx-log-out"></i> Sair
                    </button>
                </div>
            </header>

            <nav className="admin-abas" aria-label="Seções da área administrativa">
                <NavLink to="/admin/indicacoes">
                    <i className="bx bxs-user-plus"></i> Indicações
                </NavLink>
                <NavLink to="/admin/turmas">
                    <i className="bx bxs-school"></i> Turmas
                </NavLink>
            </nav>

            <main className="admin-conteudo">
                <Outlet />
            </main>
        </div>
    );
}
