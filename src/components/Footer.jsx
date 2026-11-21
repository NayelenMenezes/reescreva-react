import { Link } from 'react-router-dom';

export default function Footer() {
    return (
        <footer className="footer-principal">
            <div className="footer-container">
                <div className="footer-coluna">
                    <h3>Reescreva</h3>
                    <p>
                        Plataforma de apoio à alfabetização e inclusão social de jovens,
                        adultos e idosos.
                    </p>
                    <small>Projeto acadêmico — IFBA Campus Irecê</small>
                </div>

                <div className="footer-coluna">
                    <h4>Navegação</h4>
                    <ul>
                        <li>
                            <Link to="/">Página Inicial</Link>
                        </li>
                        <li>
                            <Link to="/em-breve">Buscar Turmas</Link>
                        </li>
                        <li>
                            <Link to="/em-breve">Indicar Alguém</Link>
                        </li>
                    </ul>
                </div>

                <div className="footer-coluna">
                    <h4>Projeto</h4>
                    <ul>
                        <li>
                            <Link to="/login">Área Administrativa</Link>
                        </li>
                        <li>Suporte à leitura por voz nativo</li>
                    </ul>
                </div>
            </div>

            <div className="footer-bottom">
                <p>&copy; 2026 Reescreva. Desenvolvido para fins educacionais.</p>
            </div>
        </footer>
    );
}