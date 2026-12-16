import { request } from './api';

export const STATUS_INDICACAO = [
    { valor: 'PENDENTE', rotulo: 'Pendente', cor: 'pendente' },
    { valor: 'EM_CONTATO', rotulo: 'Em contato', cor: 'contato' },
    { valor: 'MATRICULADO', rotulo: 'Matriculado', cor: 'matriculado' },
    { valor: 'CANCELADO', rotulo: 'Cancelado', cor: 'cancelado' },
];

export function infoStatus(status) {
    return STATUS_INDICACAO.find((s) => s.valor === status) ?? { valor: status, rotulo: status, cor: '' };
}

/**
 * POST /api/indicacoes/save. Devolve 201 com a indicação criada.
 * Campos: nomeInteressado, telefone, idade, bairroInteressado?, quemIndicou?,
 * observacoes?, turmaId?
 */
export function salvarIndicacao(indicacao) {
    return request('/api/indicacoes/save', { method: 'POST', body: indicacao });
}

// ---------- Área administrativa ----------

/**
 * GET /api/indicacoes/findall (paginado).
 * Resposta: { content: [...], page: { size, number, totalElements, totalPages } }
 */
export function listarIndicacoes({ status, turmaId, page = 0, size = 10, sort = 'dataIndicacao,desc' } = {}, signal) {
    return request('/api/indicacoes/findall', {
        params: { status, turmaId, page, size, sort },
        signal,
    });
}

/** PATCH /updatestatus/{id}?status= . MATRICULADO ocupa vaga; sair de MATRICULADO devolve. */
export function alterarStatusIndicacao(id, status) {
    return request(`/api/indicacoes/updatestatus/${id}`, { method: 'PATCH', params: { status } });
}

/** PATCH /assignturma/{id}/{turmaId}. Não ocupa vaga (só a matrícula ocupa). */
export function vincularTurma(id, turmaId) {
    return request(`/api/indicacoes/assignturma/${id}/${turmaId}`, { method: 'PATCH' });
}

/** DELETE /delete/{id} -> 204. Se estava matriculada, a vaga volta para a turma. */
export function excluirIndicacao(id) {
    return request(`/api/indicacoes/delete/${id}`, { method: 'DELETE' });
}
