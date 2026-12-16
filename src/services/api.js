// Cliente HTTP do front-end do Reescreva.
//
// Em desenvolvimento, VITE_API_URL fica vazia: as chamadas vão para /api/... e o
// proxy do Vite (vite.config.js) repassa para http://localhost:8080.
// Em produção (Vercel), defina VITE_API_URL com a URL pública da API.

const BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

/** Erro no formato do ErroRespostaDTO do back-end ({ status, mensagem, detalhes }). */
export class ApiError extends Error {
    constructor(status, mensagem, detalhes = []) {
        super(mensagem);
        this.name = 'ApiError';
        this.status = status;
        this.detalhes = Array.isArray(detalhes) ? detalhes : [];
    }
}

function montarUrl(caminho, params) {
    const url = new URL(`${BASE_URL}${caminho}`, window.location.origin);
    if (params) {
        Object.entries(params).forEach(([chave, valor]) => {
            if (valor !== undefined && valor !== null && valor !== '') {
                url.searchParams.append(chave, String(valor));
            }
        });
    }
    return url.toString();
}

/**
 * Faz a requisição e devolve o JSON da resposta.
 * Respostas 204 (ou sem corpo) devolvem null.
 * Erros HTTP viram ApiError com a mensagem e os detalhes enviados pela API.
 */
export async function request(caminho, { method = 'GET', params, body, signal } = {}) {
    const opcoes = { method, signal, headers: { Accept: 'application/json' } };

    if (body !== undefined) {
        opcoes.headers['Content-Type'] = 'application/json';
        opcoes.body = JSON.stringify(body);
    }

    let resposta;
    try {
        resposta = await fetch(montarUrl(caminho, params), opcoes);
    } catch (erro) {
        if (erro.name === 'AbortError') throw erro;
        throw new ApiError(
            0,
            'Não foi possível conectar ao servidor. Verifique sua internet ou tente de novo em instantes.'
        );
    }

    if (resposta.status === 204) return null;

    const texto = await resposta.text();
    let dados = null;
    if (texto) {
        try {
            dados = JSON.parse(texto);
        } catch {
            dados = null;
        }
    }

    if (!resposta.ok) {
        throw new ApiError(
            resposta.status,
            dados?.mensagem || `Erro ${resposta.status} ao falar com o servidor.`,
            dados?.detalhes
        );
    }

    return dados;
}
