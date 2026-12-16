import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/auth';

/** Só deixa passar quem fez login. Os demais vão para /login e voltam depois. */
export default function RotaProtegida() {
    const { usuario } = useAuth();
    const location = useLocation();

    if (!usuario) {
        return <Navigate to="/login" replace state={{ de: location.pathname + location.search }} />;
    }
    return <Outlet />;
}
