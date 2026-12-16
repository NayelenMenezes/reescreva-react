import { useCallback, useMemo, useState } from 'react';
import useRequisicao from '../../hooks/useRequisicao';
import { useAuth } from '../../context/auth';
import MensagemErro from '../../components/MensagemErro';
import Aviso from '../../components/admin/Aviso';
import ModalConfirmacao from '../../components/admin/ModalConfirmacao';
import TurmaFormModal from '../../components/admin/TurmaFormModal';
import {
    TURNOS,
    alterarSituacaoTurma,
    excluirTurma,
    listarTodasTurmas,
    rotuloTurno,
} from '../../services/turmaService';

function normalizar(texto) {
    return (texto ?? '')
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase();
}

export default function AdminTurmas() {
    const { isAdministrador } = useAuth();
    const turmasReq = useRequisicao((signal) => listarTodasTurmas(signal), 'turmas');
    const { recarregar } = turmasReq;

    const [busca, setBusca] = useState('');
    const [turno, setTurno] = useState('');
    const [situacao, setSituacao] = useState('');
    const [aviso, setAviso] = useState('');

    const [formulario, setFormulario] = useState(null); // { turma } (turma null = nova)
    const [desativando, setDesativando] = useState(null); // turma
    const [exclusao, setExclusao] = useState(null); // turma
    const [salvando, setSalvando] = useState(false);
    const [erroAcao, setErroAcao] = useState(null);
    const [erroSituacao, setErroSituacao] = useState(null);
    const [situacaoEmAndamento, setSituacaoEmAndamento] = useState(null);

    const fecharAviso = useCallback(() => setAviso(''), []);

    const turmas = useMemo(() => {
        const termo = normalizar(busca.trim());
        return (turmasReq.dados ?? [])
            .filter((t) => !turno || t.turno === turno)
            .filter((t) => !situacao || (situacao === 'ativas' ? t.ativa : !t.ativa))
            .filter(
                (t) => !termo || [t.nomeLocal, t.bairro, t.endereco].some((c) => normalizar(c).includes(termo))
            )
            .sort((a, b) => a.nomeLocal.localeCompare(b.nomeLocal, 'pt-BR'));
    }, [turmasReq.dados, busca, turno, situacao]);

    const resumo = useMemo(() => {
        const todas = turmasReq.dados ?? [];
        const ativas = todas.filter((t) => t.ativa);
        return {
            total: todas.length,
            ativas: ativas.length,
            vagasLivres: ativas.reduce((soma, t) => soma + t.vagasDisponiveis, 0),
            semLocal: ativas.filter((t) => t.latitude == null || t.longitude == null).length,
        };
    }, [turmasReq.dados]);

    function fecharModais() {
        setDesativando(null);
        setExclusao(null);
        setErroAcao(null);
    }

    async function mudarSituacao(turma, ativa) {
        setSalvando(true);
        setSituacaoEmAndamento(turma.id);
        setErroAcao(null);
        setErroSituacao(null);
        try {
            await alterarSituacaoTurma(turma.id, ativa);
            fecharModais();
            setAviso(ativa ? `Turma "${turma.nomeLocal}" ativada.` : `Turma "${turma.nomeLocal}" desativada.`);
            recarregar();
        } catch (erro) {
            if (desativando || exclusao) setErroAcao(erro);
            else setErroSituacao(erro);
        } finally {
            setSalvando(false);
            setSituacaoEmAndamento(null);
        }
    }

    function clicarSituacao(turma) {
        if (turma.ativa) {
            setErroAcao(null);
            setDesativando(turma);
        } else {
            mudarSituacao(turma, true);
        }
    }

    async function confirmarExclusao() {
        setSalvando(true);
        setErroAcao(null);
        try {
            await excluirTurma(exclusao.id);
            const nome = exclusao.nomeLocal;
            fecharModais();
            setAviso(`Turma "${nome}" excluída.`);
            recarregar();
        } catch (erro) {
            setErroAcao(erro);
        } finally {
            setSalvando(false);
        }
    }

    return (
        <section>
            <div className="admin-titulo">
                <div>
                    <h1>Turmas</h1>
                    {turmasReq.dados && (
                        <p>
                            {resumo.ativas} de {resumo.total} turma(s) ativa(s) · {resumo.vagasLivres} vaga(s) livre(s)
                        </p>
                    )}
                </div>
                <button type="button" className="btn-admin btn-primario" onClick={() => setFormulario({ turma: null })}>
                    <i className="bx bx-plus"></i> Nova turma
                </button>
            </div>

            {resumo.semLocal > 0 && (
                <div className="destaque-vaga ocupa">
                    <i className="bx bx-map"></i>
                    {resumo.semLocal === 1
                        ? '1 turma ativa está sem localização e não aparece no mapa do site.'
                        : `${resumo.semLocal} turmas ativas estão sem localização e não aparecem no mapa do site.`}{' '}
                    Use "Editar" para marcar no mapa.
                </div>
            )}

            <div className="admin-filtros">
                <label>
                    Procurar
                    <input
                        type="search"
                        placeholder="Nome, bairro ou endereço"
                        value={busca}
                        onChange={(e) => setBusca(e.target.value)}
                    />
                </label>
                <label>
                    Turno
                    <select value={turno} onChange={(e) => setTurno(e.target.value)}>
                        <option value="">Todos</option>
                        {TURNOS.map((t) => (
                            <option key={t.valor} value={t.valor}>
                                {t.rotulo}
                            </option>
                        ))}
                    </select>
                </label>
                <label>
                    Situação
                    <select value={situacao} onChange={(e) => setSituacao(e.target.value)}>
                        <option value="">Todas</option>
                        <option value="ativas">Ativas</option>
                        <option value="inativas">Inativas</option>
                    </select>
                </label>
            </div>

            <MensagemErro erro={turmasReq.erro} onTentarDeNovo={recarregar} />
            <MensagemErro erro={erroSituacao} />

            {!turmasReq.dados && turmasReq.carregando && <p className="tabela-vazia">Carregando turmas...</p>}

            {turmasReq.dados && (
                <div className={`tabela-admin-box ${turmasReq.carregando ? 'atualizando' : ''}`} aria-busy={turmasReq.carregando}>
                    <table className="tabela-admin">
                        <thead>
                            <tr>
                                <th>Local</th>
                                <th>Bairro</th>
                                <th>Turno</th>
                                <th>Vagas</th>
                                <th>Mapa</th>
                                <th>Situação</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {turmas.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="tabela-vazia">
                                        {resumo.total === 0
                                            ? 'Nenhuma turma cadastrada ainda. Clique em "Nova turma".'
                                            : 'Nenhuma turma com esses filtros.'}
                                    </td>
                                </tr>
                            )}
                            {turmas.map((t) => {
                                const ocupacao = t.vagasTotais > 0 ? (t.vagasOcupadas / t.vagasTotais) * 100 : 0;
                                const temLocal = t.latitude != null && t.longitude != null;
                                return (
                                    <tr key={t.id}>
                                        <td>
                                            <strong>{t.nomeLocal}</strong>
                                            <span className="texto-secundario">{t.endereco}</span>
                                        </td>
                                        <td>{t.bairro}</td>
                                        <td>{rotuloTurno(t.turno)}</td>
                                        <td>
                                            {t.vagasOcupadas}/{t.vagasTotais} ocupadas
                                            <div
                                                className={`vagas-barra ${t.vagasDisponiveis === 0 ? 'cheia' : ''}`}
                                                aria-hidden="true"
                                            >
                                                <span style={{ width: `${Math.min(ocupacao, 100)}%` }}></span>
                                            </div>
                                            <span className="texto-secundario">
                                                {t.vagasDisponiveis === 0 ? 'Lotada' : `${t.vagasDisponiveis} livre(s)`}
                                            </span>
                                        </td>
                                        <td>
                                            {temLocal ? (
                                                <span className="etiqueta status-matriculado" title={`${t.latitude}, ${t.longitude}`}>
                                                    <i className="bx bxs-map"></i> No mapa
                                                </span>
                                            ) : (
                                                <span className="etiqueta status-pendente">Sem local</span>
                                            )}
                                        </td>
                                        <td>
                                            <button
                                                type="button"
                                                className={`btn-situacao ${t.ativa ? 'ativa' : 'inativa'}`}
                                                onClick={() => clicarSituacao(t)}
                                                disabled={situacaoEmAndamento === t.id}
                                                aria-pressed={t.ativa}
                                                title={t.ativa ? 'Clique para desativar' : 'Clique para ativar'}
                                            >
                                                <i className={`bx ${t.ativa ? 'bxs-toggle-right' : 'bx-toggle-left'}`}></i>
                                                {t.ativa ? 'Ativa' : 'Inativa'}
                                            </button>
                                        </td>
                                        <td>
                                            <div className="acoes-tabela">
                                                <button
                                                    type="button"
                                                    className="btn-tabela editar"
                                                    onClick={() => setFormulario({ turma: t })}
                                                >
                                                    <i className="bx bx-edit-alt"></i> Editar
                                                </button>
                                                {isAdministrador && (
                                                    <button
                                                        type="button"
                                                        className="btn-tabela excluir"
                                                        onClick={() => {
                                                            setErroAcao(null);
                                                            setExclusao(t);
                                                        }}
                                                    >
                                                        <i className="bx bx-trash"></i> Excluir
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {formulario && (
                <TurmaFormModal
                    turma={formulario.turma}
                    onFechar={() => setFormulario(null)}
                    onSalvo={(mensagem) => {
                        setFormulario(null);
                        setAviso(mensagem);
                        recarregar();
                    }}
                />
            )}

            {desativando && (
                <ModalConfirmacao
                    titulo="Desativar turma"
                    textoConfirmar="Desativar"
                    perigo
                    carregando={salvando}
                    erro={erroAcao}
                    onConfirmar={() => mudarSituacao(desativando, false)}
                    onCancelar={fecharModais}
                >
                    <p>
                        Desativar <strong>{desativando.nomeLocal}</strong> ({rotuloTurno(desativando.turno)})?
                    </p>
                    <div className="destaque-vaga info">
                        <i className="bx bx-info-circle"></i>
                        <span>
                            A turma sai do mapa do site e não recebe novas indicações nem matrículas. Quem já está
                            matriculado continua na turma. Dá para reativar depois.
                        </span>
                    </div>
                </ModalConfirmacao>
            )}

            {exclusao && (
                <ModalConfirmacao
                    titulo="Excluir turma"
                    textoConfirmar="Excluir"
                    perigo
                    carregando={salvando}
                    erro={erroAcao}
                    onConfirmar={confirmarExclusao}
                    onCancelar={fecharModais}
                    desabilitado={Boolean(erroAcao && erroAcao.status === 400)}
                    acoesExtras={
                        erroAcao?.status === 400 && exclusao.ativa ? (
                            <button
                                type="button"
                                className="btn-admin btn-azul"
                                onClick={() => mudarSituacao(exclusao, false)}
                                disabled={salvando}
                            >
                                Desativar turma
                            </button>
                        ) : null
                    }
                >
                    <p>
                        Excluir <strong>{exclusao.nomeLocal}</strong> ({rotuloTurno(exclusao.turno)})? Não dá para
                        desfazer.
                    </p>
                    <p className="texto-secundario">
                        Turmas com indicações vinculadas não podem ser excluídas. Nesse caso, desative a turma.
                    </p>
                </ModalConfirmacao>
            )}

            <Aviso aviso={aviso} onFechar={fecharAviso} />
        </section>
    );
}
