import Modal from './Modal';
import MensagemErro from '../MensagemErro';

/**
 * Confirmação de ação. Enquanto `carregando`, os botões ficam travados.
 * `erro` (ApiError) aparece dentro da janela; `acoesExtras` permite um botão alternativo.
 */
export default function ModalConfirmacao({
    titulo,
    children,
    textoConfirmar = 'Confirmar',
    perigo = false,
    carregando = false,
    desabilitado = false,
    erro = null,
    acoesExtras = null,
    onConfirmar,
    onCancelar,
}) {
    return (
        <Modal
            titulo={titulo}
            onFechar={onCancelar}
            bloqueado={carregando}
            largura="pequena"
            rodape={
                <>
                    <button type="button" className="btn-admin btn-secundario" onClick={onCancelar} disabled={carregando}>
                        Cancelar
                    </button>
                    {acoesExtras}
                    <button
                        type="button"
                        className={`btn-admin ${perigo ? 'btn-perigo' : 'btn-primario'}`}
                        onClick={onConfirmar}
                        disabled={carregando || desabilitado}
                    >
                        {carregando ? 'Aguarde...' : textoConfirmar}
                    </button>
                </>
            }
        >
            {children}
            <MensagemErro erro={erro} />
        </Modal>
    );
}
