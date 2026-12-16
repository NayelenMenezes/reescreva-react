import { Navigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import LoginForm from '../components/LoginForm';
import { useAuth } from '../context/auth';
import './Login.css';

export default function Login() {
  const { usuario } = useAuth();
  const location = useLocation();
  // Já logado (ou acabou de entrar): vai para a página que tentou abrir, ou para /admin.
  if (usuario) return <Navigate to={location.state?.de || '/admin'} replace />;

  return (
    <div className="login-page">
      <Header />
      <main className="login-main">
        <div className="login-container">
          <LoginForm />
        </div>
      </main>
    </div>
  );
}
