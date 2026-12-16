import { useEffect, useId, useRef } from 'react';
import './Modal.css';

/** Janela modal acessível: Esc fecha, foco vai para dentro ao abrir e volta ao fechar. */
export default function Modal({ titulo, onFechar, children, rodape, largura = 'normal', bloqueado = false }) {
    const idTitulo = useId();
    const caixa = useRef(null);

    useEffect(() => {
        const anterior = document.activeElement;
        const primeiro = caixa.current?.querySelector(
            'input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled])'
        );
        (primeiro ?? caixa.current)?.focus();
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = '';
            anterior?.focus?.();
        };
    }, []);

    useEffect(() => {
        function teclado(e) {
            if (e.key === 'Escape' && !bloqueado) onFechar();
        }
        document.addEventListener('keydown', teclado);
        return () => document.removeEventListener('keydown', teclado);
    }, [onFechar, bloqueado]);

    return (
        <div
            className="modal-fundo"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget && !bloqueado) onFechar();
            }}
        >
            <div
                className={`modal-caixa modal-${largura}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby={idTitulo}
                ref={caixa}
                tabIndex={-1}
            >
                <div className="modal-topo">
                    <h2 id={idTitulo}>{titulo}</h2>
                    <button
                        type="button"
                        className="modal-fechar"
                        onClick={onFechar}
                        disabled={bloqueado}
                        aria-label="Fechar"
                    >
                        <i className="bx bx-x"></i>
                    </button>
                </div>
                <div className="modal-corpo">{children}</div>
                {rodape && <div className="modal-rodape">{rodape}</div>}
            </div>
        </div>
    );
}
