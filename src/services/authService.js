import { request } from './api';

/**
 * POST /api/usuarios/login.
 * 200: { id, nomeCompleto, email, perfil, mensagem } (não há token).
 * 401: e-mail/senha incorretos ou conta não ativa. 400: campos inválidos.
 */
export function entrar(email, senha) {
    return request('/api/usuarios/login', { method: 'POST', body: { email, senha } });
}
