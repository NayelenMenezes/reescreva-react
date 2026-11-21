import { useState } from "react";
import { useNavigate } from 'react-router-dom';

export default function LoginForm() {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const navigate = useNavigate();

    function handleSubmit(e) {
        e.preventDefault();
        if (!email || !senha) {
            setErro('Preencha todos os campos');
            return;
        }
        setErro('')
        navigate('/usuarios');
    }

    return (
        <form id="login-form" onSubmit={handleSubmit}>
            <h1>Login Reescreva</h1>

            {erro && <div id="mensagem-erro">{erro}</div>}

            <div className="mb-3 input-box">
                <label htmlFor="email" className="form-label">
                    Usuário ou E-mail
                </label>
                <div className="campo-com-icone">
                    <input
                        id="email"
                        className="form-control"
                        placeholder="Digite seu usuário"
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <i className="bx bxs-user"></i>
                </div>
            </div>

            <div className="mb-3 input-box">
                <label htmlFor="senha" className="form-label">
                    Senha
                </label>
                <div className="campo-com-icone">
                    <input
                        id="senha"
                        className="form-control"
                        placeholder="Digite sua senha"
                        required
                        type="password"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                    />
                    <i className="bx bxs-lock-alt"></i>
                </div>
            </div>

            <div className="esquecer-senha">
                <a href="#">Esqueci minha senha</a>
            </div>

            <button type="submit" className="btn btn-login">
                Login
            </button>

            <div className="cadastrar">
                <p>
                    Não tem uma conta? <a href="#">Cadastre-se</a>
                </p>
            </div>
        </form>
    );
}