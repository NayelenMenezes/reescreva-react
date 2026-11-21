import { Link } from 'react-router-dom';

export default function Navbar() {
    return (
        <nav id="menu" aria-label="Menu principal">
            <ul>
                <li>
                    <Link to="/">Home</Link>
                </li>
                <li>
                    <Link to="/em-breve">Turmas</Link>
                </li>
                <li>
                    <Link to="/em-breve">Indique Alguém</Link>
                </li>
            </ul>
        </nav>
    );
}