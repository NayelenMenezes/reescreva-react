import { useEffect } from 'react';

/** Mensagem de sucesso que some sozinha depois de alguns segundos. */
export default function Aviso({ aviso, onFechar }) {
    useEffect(() => {
        if (!aviso) return;
        const timer = setTimeout(onFechar, 5000);
        return () => clearTimeout(timer);
    }, [aviso, onFechar]);

    if (!aviso) return null;
    return (
        <div className="aviso-sucesso" role="status">
            <i className="bx bxs-check-circle"></i>
            <span>{aviso}</span>
            <button type="button" onClick={onFechar} aria-label="Fechar aviso">
                <i className="bx bx-x"></i>
            </button>
        </div>
    );
}
