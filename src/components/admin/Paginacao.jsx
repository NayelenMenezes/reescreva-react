/** Navegação entre páginas a partir do objeto `page` da API. */
export default function Paginacao({ page, onMudar, desabilitado = false }) {
    if (!page || page.totalPages <= 1) return null;
    const atual = page.number;
    const total = page.totalPages;

    return (
        <nav className="paginacao" aria-label="Paginação">
            <button
                type="button"
                className="btn-admin btn-secundario"
                onClick={() => onMudar(atual - 1)}
                disabled={desabilitado || atual === 0}
            >
                <i className="bx bx-chevron-left"></i> Anterior
            </button>
            <span>
                Página {atual + 1} de {total}
            </span>
            <button
                type="button"
                className="btn-admin btn-secundario"
                onClick={() => onMudar(atual + 1)}
                disabled={desabilitado || atual >= total - 1}
            >
                Próxima <i className="bx bx-chevron-right"></i>
            </button>
        </nav>
    );
}
