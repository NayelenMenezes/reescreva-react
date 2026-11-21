import Header from '../components/Header';
import LoginForm from '../components/LoginForm';
import './Login.css';

export default function Login() {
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