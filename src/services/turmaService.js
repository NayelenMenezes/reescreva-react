import { request } from './api';

export const TURNOS = [
    { valor: 'MATUTINO', rotulo: 'Manhã' },
    { valor: 'VESPERTINO', rotulo: 'Tarde' },
    { valor: 'NOTURNO', rotulo: 'Noite' },
];

export function rotuloTurno(turno) {
    return TURNOS.find((t) => t.valor === turno)?.rotulo ?? turno ?? '';
}

/**
 * GET /api/turmas/findall. A API devolve um array direto (sem paginação).
 * Filtros opcionais: turno (MATUTINO | VESPERTINO | NOTURNO), bairro e onlyActive.
 */
export function listarTurmas({ turno, bairro, onlyActive = true } = {}, signal) {
    return request('/api/turmas/findall', {
        params: { turno, bairro, onlyActive },
        signal,
    });
}

export function buscarTurma(id, signal) {
    return request(`/api/turmas/findbyid/${id}`, { signal });
}

// ---------- Área administrativa ----------

/** Todas as turmas, inclusive as inativas. */
export function listarTodasTurmas(signal) {
    return request('/api/turmas/findall', { params: { onlyActive: false }, signal });
}

/** POST /api/turmas/save -> 201 com a turma criada. */
export function cadastrarTurma(turma) {
    return request('/api/turmas/save', { method: 'POST', body: turma });
}

/** PUT /api/turmas/update/{id} -> 204 sem corpo. */
export function atualizarTurma(id, turma) {
    return request(`/api/turmas/update/${id}`, { method: 'PUT', body: turma });
}

/** PATCH /api/turmas/updatestatus/{id}?ativa=true|false -> 200 com a turma. */
export function alterarSituacaoTurma(id, ativa) {
    return request(`/api/turmas/updatestatus/${id}`, { method: 'PATCH', params: { ativa } });
}

/** DELETE /api/turmas/delete/{id} -> 204. 400 se houver indicações vinculadas. */
export function excluirTurma(id) {
    return request(`/api/turmas/delete/${id}`, { method: 'DELETE' });
}
