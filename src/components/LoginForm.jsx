import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/auth';
import { ApiError } from '../services/api';
import { errosPorCampo } from '../utils/formatos';

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mensagemDoErro(erro) {
    if (!(erro instanceof ApiError)) return 'Não foi possível entrar. Tente de novo.';
    if (erro.status === 401) return 'E-mail ou senha incorretos, ou conta sem acesso liberado.';
    if (erro.status === 0) return erro.message;
    if (erro.status === 400 && erro.detalhes.length === 0) return erro.message;
    if (erro.status === 400) return 'Confira os campos destacados.';
    return 'O servidor teve um problema. Tente de novo em instantes.';
}

export default function LoginForm() {
    const { entrar } = useAuth();
    const location = useLocation();

    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [erro, setErro] = useState('');
    const [errosCampos, setErrosCampos] = useState({});
    const [entrando, setEntrando] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setErro('');

        const novosErros = {};
        if (!EMAIL_VALIDO.test(email.trim())) novosErros.email = 'Informe um e-mail válido.';
        if (!senha) novosErros.senha = 'Informe a senha.';
        setErrosCampos(novosErros);
        if (Object.keys(novosErros).length > 0) return;

        setEntrando(true);
        try {
            // Ao entrar, a página Login redireciona sozinha (para a página pedida ou /admin).
            await entrar(email.trim(), senha);
        } catch (err) {
            setErro(mensagemDoErro(err));
            if (err instanceof ApiError) setErrosCampos(errosPorCampo(err.detalhes, ['email', 'senha']));
            setSenha('');
        } finally {
            setEntrando(false);
        }
    }

    return (
        <form id="login-form" onSubmit={handleSubmit} noValidate>
            <h1>Login Reescreva</h1>

            {location.state?.de && !erro && (
                <div className="login-aviso">Entre para acessar a área administrativa.</div>
            )}

            {erro && (
                <div id="mensagem-erro" role="alert">
                    {erro}
                </div>
            )}

            <div className="mb-3 input-box">
                <label htmlFor="email" className="form-label">
                    E-mail
                </label>
                <div className="campo-com-icone">
                    <input
                        id="email"
                        className={`form-control ${errosCampos.email ? 'login-input-invalido' : ''}`}
                        placeholder="Digite seu e-mail"
                        type="email"
                        autoComplete="username"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        aria-invalid={errosCampos.email ? 'true' : undefined}
                        aria-describedby={errosCampos.email ? 'email-erro' : undefined}
                    />
                    <i className="bx bxs-user"></i>
                </div>
                {errosCampos.email && (
                    <small id="email-erro" className="login-erro-campo">
                        {errosCampos.email}
                    </small>
                )}
            </div>

            <div className="mb-3 input-box">
                <label htmlFor="senha" className="form-label">
                    Senha
                </label>
                <div className="campo-com-icone">
                    <input
                        id="senha"
                        className={`form-control ${errosCampos.senha ? 'login-input-invalido' : ''}`}
                        placeholder="Digite sua senha"
                        type={mostrarSenha ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        aria-invalid={errosCampos.senha ? 'true' : undefined}
                        aria-describedby={errosCampos.senha ? 'senha-erro' : undefined}
                    />
                    <button
                        type="button"
                        className="btn-ver-senha"
                        onClick={() => setMostrarSenha((v) => !v)}
                        aria-label={mostrarSenha ? 'Esconder senha' : 'Mostrar senha'}
                        title={mostrarSenha ? 'Esconder senha' : 'Mostrar senha'}
                    >
                        <i className={`bx ${mostrarSenha ? 'bx-hide' : 'bx-show'}`}></i>
                    </button>
                </div>
                {errosCampos.senha && (
                    <small id="senha-erro" className="login-erro-campo">
                        {errosCampos.senha}
                    </small>
                )}
            </div>

            <button type="submit" className="btn btn-login" disabled={entrando}>
                {entrando ? 'Entrando...' : 'Login'}
            </button>

            <p className="login-rodape">Acesso restrito à equipe do Reescreva.</p>
        </form>
    );
}
