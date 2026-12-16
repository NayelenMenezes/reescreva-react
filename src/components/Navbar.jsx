import { NavLink } from 'react-router-dom';

export default function Navbar() {
    return (
        <nav id="menu" aria-label="Menu principal">
            <ul>
                <li>
                    <NavLink to="/" end>Home</NavLink>
                </li>
                <li>
                    <NavLink to="/turmas">Turmas</NavLink>
                </li>
                <li>
                    <NavLink to="/indicar">Indique Alguém</NavLink>
                </li>
            </ul>
        </nav>
    );
}
