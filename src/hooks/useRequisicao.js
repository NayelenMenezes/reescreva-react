import { useCallback, useEffect, useState } from 'react';

/**
 * Executa `buscar(signal)` sempre que `chave` mudar (ou ao chamar recarregar()).
 * Durante uma nova busca os dados anteriores continuam disponíveis.
 * Devolve { dados, erro, carregando, recarregar }.
 */
export default function useRequisicao(buscar, chave) {
    const [tentativa, setTentativa] = useState(0);
    const chaveAtual = `${chave}#${tentativa}`;
    const [resultado, setResultado] = useState({ chave: null, dados: null, erro: null });

    useEffect(() => {
        const controle = new AbortController();
        buscar(controle.signal)
            .then((dados) => setResultado({ chave: chaveAtual, dados, erro: null }))
            .catch((erro) => {
                if (erro.name !== 'AbortError') {
                    setResultado((r) => ({ chave: chaveAtual, dados: r.dados, erro }));
                }
            });
        return () => controle.abort();
        // `buscar` muda a cada render; quem decide quando buscar de novo é a chave.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chaveAtual]);

    const recarregar = useCallback(() => setTentativa((t) => t + 1), []);

    return {
        dados: resultado.dados,
        erro: resultado.chave === chaveAtual ? resultado.erro : null,
        carregando: resultado.chave !== chaveAtual,
        recarregar,
    };
}
