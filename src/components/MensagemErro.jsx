/** Mostra um ApiError (mensagem + detalhes do ErroRespostaDTO). */
export default function MensagemErro({ erro, onTentarDeNovo }) {
    if (!erro) return null;

    return (
        <div className="mensagem-erro-api" role="alert">
            <p>
                <i className="bx bx-error-circle"></i> {erro.message}
            </p>
            {erro.detalhes?.length > 0 && (
                <ul>
                    {erro.detalhes.map((d) => (
                        <li key={d}>{d}</li>
                    ))}
                </ul>
            )}
            {onTentarDeNovo && (
                <button type="button" className="btn-tentar" onClick={onTentarDeNovo}>
                    Tentar de novo
                </button>
            )}
        </div>
    );
}
