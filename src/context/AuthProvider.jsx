import { useCallback, useMemo, useState } from 'react';
import { AuthContext } from './auth';
import { entrar as entrarNaApi } from '../services/authService';

// Sessão só no front-end enquanto o back-end não tem JWT.
// sessionStorage: some ao fechar o navegador. A senha nunca é guardada.
const CHAVE = 'reescreva-usuario';

function lerSessao() {
    try {
        const salvo = sessionStorage.getItem(CHAVE);
        return salvo ? JSON.parse(salvo) : null;
    } catch {
        return null;
    }
}

export default function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(lerSessao);

    const entrar = useCallback(async (email, senha) => {
        const resposta = await entrarNaApi(email, senha);
        const dados = {
            id: resposta.id,
            nomeCompleto: resposta.nomeCompleto,
            email: resposta.email,
            perfil: resposta.perfil,
        };
        sessionStorage.setItem(CHAVE, JSON.stringify(dados));
        setUsuario(dados);
        return dados;
    }, []);

    const sair = useCallback(() => {
        sessionStorage.removeItem(CHAVE);
        setUsuario(null);
    }, []);

    const valor = useMemo(
        () => ({
            usuario,
            entrar,
            sair,
            isAdministrador: usuario?.perfil === 'ADMINISTRADOR',
        }),
        [usuario, entrar, sair]
    );

    return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
