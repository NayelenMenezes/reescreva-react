import { useCallback, useEffect, useState } from 'react';
import { listarTurmas } from '../services/turmaService';

/**
 * Carrega as turmas ativas da API, refazendo a busca quando o turno muda.
 * Devolve { turmas, carregando, erro, recarregar }.
 */
export default function useTurmas(turno) {
    const [tentativa, setTentativa] = useState(0);
    const chave = `${turno ?? ''}#${tentativa}`;
    const [resultado, setResultado] = useState({ chave: null, turmas: [], erro: null });

    useEffect(() => {
        const controle = new AbortController();

        listarTurmas({ turno: turno || undefined, onlyActive: true }, controle.signal)
            .then((dados) => {
                setResultado({ chave, turmas: Array.isArray(dados) ? dados : [], erro: null });
            })
            .catch((erro) => {
                if (erro.name !== 'AbortError') {
                    setResultado({ chave, turmas: [], erro });
                }
            });

        return () => controle.abort();
    }, [chave, turno]);

    const recarregar = useCallback(() => setTentativa((t) => t + 1), []);

    return {
        turmas: resultado.turmas,
        erro: resultado.erro,
        carregando: resultado.chave !== chave,
        recarregar,
    };
}
