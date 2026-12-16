export function soDigitos(valor) {
    return (valor ?? '').replace(/\D/g, '');
}

/** Máscara (74) 99999-0000 ou (74) 3641-0000. */
export function formatarTelefone(valor) {
    const d = soDigitos(valor).slice(0, 11);
    if (d.length === 0) return '';
    if (d.length <= 2) return `(${d}`;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/** "2026-12-14T10:30:00.123" -> "14/12/2026 10:30" */
export function formatarDataHora(iso) {
    if (!iso) return '';
    const data = new Date(iso);
    if (Number.isNaN(data.getTime())) return iso;
    return data.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

/** Converte detalhes do ErroRespostaDTO ("campo: mensagem") em { campo: mensagem }. */
export function errosPorCampo(detalhes = [], camposConhecidos = []) {
    const erros = {};
    detalhes.forEach((linha) => {
        const pos = linha.indexOf(':');
        if (pos < 0) return;
        const campo = linha.slice(0, pos).trim();
        if (camposConhecidos.length === 0 || camposConhecidos.includes(campo)) {
            erros[campo] = linha.slice(pos + 1).trim();
        }
    });
    return erros;
}
