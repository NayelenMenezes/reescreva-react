import { Fragment, useCallback, useMemo, useState } from 'react';
import useRequisicao from '../../hooks/useRequisicao';
import MensagemErro from '../../components/MensagemErro';
import Paginacao from '../../components/admin/Paginacao';
import Aviso from '../../components/admin/Aviso';
import Modal from '../../components/admin/Modal';
import ModalConfirmacao from '../../components/admin/ModalConfirmacao';
import {
    STATUS_INDICACAO,
    alterarStatusIndicacao,
    excluirIndicacao,
    infoStatus,
    listarIndicacoes,
    vincularTurma,
} from '../../services/indicacaoService';
import { listarTodasTurmas, rotuloTurno } from '../../services/turmaService';
import { formatarDataHora, formatarTelefone, soDigitos } from '../../utils/formatos';

const TAMANHO_PAGINA = 10;

function nomeTurma(turma) {
    return turma ? `${turma.nomeLocal} (${rotuloTurno(turma.turno)})` : '';
}

export default function AdminIndicacoes() {
    const [filtroStatus, setFiltroStatus] = useState('');
    const [filtroTurma, setFiltroTurma] = useState('');
    const [pagina, setPagina] = useState(0);
    const [expandida, setExpandida] = useState(null);
    const [aviso, setAviso] = useState('');

    // Ações abertas em modal
    const [mudancaStatus, setMudancaStatus] = useState(null); // { indicacao, novoStatus }
    const [vinculo, setVinculo] = useState(null); // { indicacao, turmaId }
    const [exclusao, setExclusao] = useState(null); // indicacao
    const [salvando, setSalvando] = useState(false);
    const [erroAcao, setErroAcao] = useState(null);
    const [statusEmAndamento, setStatusEmAndamento] = useState(null); // id da linha
    const [erroStatus, setErroStatus] = useState(null); // erro de mudança direta (sem modal)

    const indicacoes = useRequisicao(
        (signal) =>
            listarIndicacoes(
                {
                    status: filtroStatus || undefined,
                    turmaId: filtroTurma || undefined,
                    page: pagina,
                    size: TAMANHO_PAGINA,
                },
                signal
            ),
        `${filtroStatus}|${filtroTurma}|${pagina}`
    );
    const turmasReq = useRequisicao((signal) => listarTodasTurmas(signal), 'turmas');

    const turmas = useMemo(() => turmasReq.dados ?? [], [turmasReq.dados]);
    const turmaPorId = useMemo(() => new Map(turmas.map((t) => [t.id, t])), [turmas]);
    const lista = indicacoes.dados?.content ?? [];
    const page = indicacoes.dados?.page;

    const fecharAviso = useCallback(() => setAviso(''), []);
    const { recarregar: recarregarIndicacoes } = indicacoes;
    const { recarregar: recarregarTurmas } = turmasReq;

    function depoisDeAlterar(mensagem, mexeuEmVaga) {
        setAviso(mensagem);
        recarregarIndicacoes();
        if (mexeuEmVaga) recarregarTurmas();
    }

    function fecharModais() {
        setMudancaStatus(null);
        setVinculo(null);
        setExclusao(null);
        setErroAcao(null);
    }

    function trocarFiltro(setter) {
        return (e) => {
            setter(e.target.value);
            setPagina(0);
            setExpandida(null);
        };
    }

    // ---------- Status ----------
    async function aplicarStatus(indicacao, novoStatus) {
        setSalvando(true);
        setStatusEmAndamento(indicacao.id);
        setErroAcao(null);
        setErroStatus(null);
        try {
            await alterarStatusIndicacao(indicacao.id, novoStatus);
            const mexeuEmVaga = novoStatus === 'MATRICULADO' || indicacao.status === 'MATRICULADO';
            fecharModais();
            depoisDeAlterar(
                `${indicacao.nomeInteressado}: status alterado para "${infoStatus(novoStatus).rotulo}".`,
                mexeuEmVaga
            );
        } catch (erro) {
            if (mudancaStatus) setErroAcao(erro);
            else setErroStatus(erro);
        } finally {
            setSalvando(false);
            setStatusEmAndamento(null);
        }
    }

    function escolherStatus(indicacao, novoStatus) {
        if (novoStatus === indicacao.status) return;
        const mexeEmVaga = novoStatus === 'MATRICULADO' || indicacao.status === 'MATRICULADO';
        if (mexeEmVaga) {
            setErroAcao(null);
            setMudancaStatus({ indicacao, novoStatus });
        } else {
            aplicarStatus(indicacao, novoStatus);
        }
    }

    // ---------- Vincular turma ----------
    async function confirmarVinculo() {
        if (!vinculo?.turmaId) return;
        setSalvando(true);
        setErroAcao(null);
        try {
            await vincularTurma(vinculo.indicacao.id, vinculo.turmaId);
            const turma = turmaPorId.get(Number(vinculo.turmaId));
            fecharModais();
            depoisDeAlterar(`${vinculo.indicacao.nomeInteressado} vinculado(a) a ${nomeTurma(turma)}.`, false);
        } catch (erro) {
            setErroAcao(erro);
        } finally {
            setSalvando(false);
        }
    }

    // ---------- Excluir ----------
    async function confirmarExclusao() {
        setSalvando(true);
        setErroAcao(null);
        try {
            await excluirIndicacao(exclusao.id);
            const devolveu = exclusao.status === 'MATRICULADO';
            const nome = exclusao.nomeInteressado;
            fecharModais();
            // Se a página ficou vazia, volta uma.
            if (lista.length === 1 && pagina > 0) setPagina((p) => p - 1);
            depoisDeAlterar(
                devolveu ? `Indicação de ${nome} excluída. A vaga voltou para a turma.` : `Indicação de ${nome} excluída.`,
                devolveu
            );
        } catch (erro) {
            setErroAcao(erro);
        } finally {
            setSalvando(false);
        }
    }

    const turmasParaVinculo = turmas.filter((t) => t.ativa && t.vagasDisponiveis > 0);

    return (
        <section>
            <div className="admin-titulo">
                <div>
                    <h1>Indicações</h1>
                    <p>Pessoas indicadas pelo site para estudar. Ligue, acompanhe e matricule.</p>
                </div>
            </div>

            <div className="admin-filtros">
                <label>
                    Status
                    <select value={filtroStatus} onChange={trocarFiltro(setFiltroStatus)}>
                        <option value="">Todos</option>
                        {STATUS_INDICACAO.map((s) => (
                            <option key={s.valor} value={s.valor}>
                                {s.rotulo}
                            </option>
                        ))}
                    </select>
                </label>
                <label>
                    Turma
                    <select value={filtroTurma} onChange={trocarFiltro(setFiltroTurma)}>
                        <option value="">Todas</option>
                        {turmas.map((t) => (
                            <option key={t.id} value={t.id}>
                                {nomeTurma(t)}
                                {t.ativa ? '' : ' - inativa'}
                            </option>
                        ))}
                    </select>
                </label>
                {(filtroStatus || filtroTurma) && (
                    <button
                        type="button"
                        className="btn-admin btn-secundario"
                        onClick={() => {
                            setFiltroStatus('');
                            setFiltroTurma('');
                            setPagina(0);
                        }}
                    >
                        Limpar filtros
                    </button>
                )}
            </div>

            <MensagemErro erro={indicacoes.erro} onTentarDeNovo={recarregarIndicacoes} />
            <MensagemErro erro={erroStatus} />

            {!indicacoes.dados && indicacoes.carregando && <p className="tabela-vazia">Carregando indicações...</p>}

            {indicacoes.dados && (
                <>
                    <div
                        className={`tabela-admin-box ${indicacoes.carregando ? 'atualizando' : ''}`}
                        aria-busy={indicacoes.carregando}
                    >
                        <table className="tabela-admin">
                            <thead>
                                <tr>
                                    <th>Interessado(a)</th>
                                    <th>Contato</th>
                                    <th>Bairro</th>
                                    <th>Turma</th>
                                    <th>Status</th>
                                    <th>Indicado em</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>
                            <tbody>
                                {lista.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="tabela-vazia">
                                            Nenhuma indicação encontrada.
                                        </td>
                                    </tr>
                                )}
                                {lista.map((ind) => {
                                    const info = infoStatus(ind.status);
                                    const tel = soDigitos(ind.telefone);
                                    const aberta = expandida === ind.id;
                                    const matriculado = ind.status === 'MATRICULADO';
                                    return (
                                        <Fragment key={ind.id}>
                                            <tr>
                                                <td>
                                                    <strong>{ind.nomeInteressado}</strong>
                                                    <span className="texto-secundario">{ind.idade} anos</span>
                                                </td>
                                                <td>
                                                    <a className="link-contato" href={`tel:${tel}`}>
                                                        <i className="bx bx-phone"></i> {formatarTelefone(tel)}
                                                    </a>
                                                    <a
                                                        className="link-contato"
                                                        href={`https://wa.me/55${tel}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        <i className="bx bxl-whatsapp"></i> WhatsApp
                                                    </a>
                                                </td>
                                                <td>{ind.bairroInteressado || '—'}</td>
                                                <td>
                                                    {ind.turmaId ? (
                                                        <>
                                                            {ind.turmaNomeLocal}
                                                            <span className="texto-secundario">
                                                                {rotuloTurno(ind.turmaTurno)}
                                                            </span>
                                                        </>
                                                    ) : (
                                                        <span className="texto-secundario">Sem turma</span>
                                                    )}
                                                </td>
                                                <td>
                                                    <label className="visualmente-oculto" htmlFor={`status-${ind.id}`}>
                                                        Status de {ind.nomeInteressado}
                                                    </label>
                                                    <select
                                                        id={`status-${ind.id}`}
                                                        className={`select-status status-${info.cor}`}
                                                        value={ind.status}
                                                        disabled={statusEmAndamento === ind.id}
                                                        onChange={(e) => escolherStatus(ind, e.target.value)}
                                                    >
                                                        {STATUS_INDICACAO.map((s) => (
                                                            <option key={s.valor} value={s.valor}>
                                                                {s.rotulo}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </td>
                                                <td>{formatarDataHora(ind.dataIndicacao)}</td>
                                                <td>
                                                    <div className="acoes-tabela">
                                                        <button
                                                            type="button"
                                                            className="btn-tabela detalhes"
                                                            onClick={() => setExpandida(aberta ? null : ind.id)}
                                                            aria-expanded={aberta}
                                                        >
                                                            <i className={`bx ${aberta ? 'bx-chevron-up' : 'bx-chevron-down'}`}></i>
                                                            Detalhes
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="btn-tabela turma"
                                                            disabled={matriculado}
                                                            title={
                                                                matriculado
                                                                    ? 'Para trocar a turma, mude o status para fora de Matriculado antes.'
                                                                    : 'Vincular turma'
                                                            }
                                                            onClick={() => {
                                                                setErroAcao(null);
                                                                setVinculo({ indicacao: ind, turmaId: '' });
                                                            }}
                                                        >
                                                            <i className="bx bxs-school"></i>
                                                            {ind.turmaId ? 'Trocar turma' : 'Vincular turma'}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="btn-tabela excluir"
                                                            onClick={() => {
                                                                setErroAcao(null);
                                                                setExclusao(ind);
                                                            }}
                                                        >
                                                            <i className="bx bx-trash"></i> Excluir
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                            {aberta && (
                                                <tr className="linha-detalhes">
                                                    <td colSpan={7}>
                                                        <strong>Quem indicou:</strong> {ind.quemIndicou || 'Não informado'}
                                                        <br />
                                                        <strong>Observações:</strong> {ind.observacoes || 'Nenhuma'}
                                                    </td>
                                                </tr>
                                            )}
                                        </Fragment>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {page && (
                        <p className="resumo-lista">
                            {page.totalElements === 1
                                ? '1 indicação encontrada.'
                                : `${page.totalElements} indicações encontradas.`}
                        </p>
                    )}
                    <Paginacao
                        page={page}
                        desabilitado={indicacoes.carregando}
                        onMudar={(n) => {
                            setPagina(n);
                            setExpandida(null);
                        }}
                    />
                </>
            )}

            {/* ---------- Modal: mudança de status que mexe em vaga ---------- */}
            {mudancaStatus && (
                <ModalStatus
                    {...mudancaStatus}
                    turma={turmaPorId.get(mudancaStatus.indicacao.turmaId)}
                    carregando={salvando}
                    erro={erroAcao}
                    onConfirmar={() => aplicarStatus(mudancaStatus.indicacao, mudancaStatus.novoStatus)}
                    onCancelar={fecharModais}
                />
            )}

            {/* ---------- Modal: vincular turma ---------- */}
            {vinculo && (
                <Modal
                    titulo="Vincular turma"
                    onFechar={fecharModais}
                    bloqueado={salvando}
                    largura="pequena"
                    rodape={
                        <>
                            <button
                                type="button"
                                className="btn-admin btn-secundario"
                                onClick={fecharModais}
                                disabled={salvando}
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                className="btn-admin btn-primario"
                                onClick={confirmarVinculo}
                                disabled={salvando || !vinculo.turmaId}
                            >
                                {salvando ? 'Aguarde...' : 'Vincular'}
                            </button>
                        </>
                    }
                >
                    <p>
                        <strong>{vinculo.indicacao.nomeInteressado}</strong>
                        <br />
                        Turma atual: {vinculo.indicacao.turmaNomeLocal || 'nenhuma'}
                    </p>
                    <div className="campo-admin">
                        <label htmlFor="vinculo-turma">
                            Nova turma
                            <select
                                id="vinculo-turma"
                                value={vinculo.turmaId}
                                onChange={(e) => setVinculo((v) => ({ ...v, turmaId: e.target.value }))}
                            >
                                <option value="">Selecione</option>
                                {turmasParaVinculo
                                    .filter((t) => t.id !== vinculo.indicacao.turmaId)
                                    .map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {nomeTurma(t)} - {t.vagasDisponiveis} vaga(s)
                                        </option>
                                    ))}
                            </select>
                        </label>
                    </div>
                    {turmasParaVinculo.length === 0 && (
                        <div className="destaque-vaga bloqueio">
                            <i className="bx bx-error"></i>
                            Nenhuma turma ativa com vaga no momento.
                        </div>
                    )}
                    <div className="destaque-vaga info">
                        <i className="bx bx-info-circle"></i>
                        Vincular não ocupa vaga. A vaga só é ocupada quando o status muda para Matriculado.
                    </div>
                    <MensagemErro erro={erroAcao} />
                </Modal>
            )}

            {/* ---------- Modal: excluir ---------- */}
            {exclusao && (
                <ModalConfirmacao
                    titulo="Excluir indicação"
                    textoConfirmar="Excluir"
                    perigo
                    carregando={salvando}
                    erro={erroAcao}
                    onConfirmar={confirmarExclusao}
                    onCancelar={fecharModais}
                >
                    <p>
                        Excluir a indicação de <strong>{exclusao.nomeInteressado}</strong>? Não dá para desfazer.
                    </p>
                    {exclusao.status === 'MATRICULADO' && (
                        <div className="destaque-vaga devolve">
                            <i className="bx bx-undo"></i>
                            Esta pessoa está matriculada. A vaga dela em {exclusao.turmaNomeLocal} será devolvida.
                        </div>
                    )}
                    {exclusao.status !== 'CANCELADO' && exclusao.status !== 'MATRICULADO' && (
                        <p className="texto-secundario">
                            Se a pessoa só desistiu, considere mudar o status para Cancelado e manter o histórico.
                        </p>
                    )}
                </ModalConfirmacao>
            )}

            <Aviso aviso={aviso} onFechar={fecharAviso} />
        </section>
    );
}

/** Confirmação de mudança de status que ocupa ou devolve vaga. */
function ModalStatus({ indicacao, novoStatus, turma, carregando, erro, onConfirmar, onCancelar }) {
    const vaiMatricular = novoStatus === 'MATRICULADO';
    const semTurma = vaiMatricular && !indicacao.turmaId;
    const semVaga = vaiMatricular && turma && (!turma.ativa || turma.vagasDisponiveis <= 0);
    const nomeDaTurma = indicacao.turmaNomeLocal ?? 'a turma';

    return (
        <ModalConfirmacao
            titulo={vaiMatricular ? 'Confirmar matrícula' : 'Sair de Matriculado'}
            textoConfirmar={vaiMatricular ? 'Matricular' : `Mudar para ${infoStatus(novoStatus).rotulo}`}
            carregando={carregando}
            desabilitado={semTurma || semVaga}
            erro={erro}
            onConfirmar={onConfirmar}
            onCancelar={onCancelar}
        >
            <p>
                <strong>{indicacao.nomeInteressado}</strong>: {infoStatus(indicacao.status).rotulo} →{' '}
                {infoStatus(novoStatus).rotulo}
            </p>

            {semTurma && (
                <div className="destaque-vaga bloqueio">
                    <i className="bx bx-error"></i>
                    Vincule uma turma antes de matricular (botão "Vincular turma").
                </div>
            )}

            {semVaga && (
                <div className="destaque-vaga bloqueio">
                    <i className="bx bx-error"></i>
                    {turma.ativa
                        ? `${nomeDaTurma} não tem vagas livres. Troque a turma ou aumente as vagas na aba Turmas.`
                        : `${nomeDaTurma} está inativa. Reative a turma ou troque a turma vinculada.`}
                </div>
            )}

            {vaiMatricular && !semTurma && !semVaga && (
                <div className="destaque-vaga ocupa">
                    <i className="bx bxs-user-check"></i>
                    <span>
                        Isso vai ocupar 1 vaga em {nomeDaTurma}
                        {turma
                            ? `: de ${turma.vagasDisponiveis} vaga(s) livre(s) passa para ${turma.vagasDisponiveis - 1}.`
                            : '.'}
                    </span>
                </div>
            )}

            {!vaiMatricular && (
                <div className="destaque-vaga devolve">
                    <i className="bx bx-undo"></i>
                    <span>
                        Isso devolve 1 vaga para {nomeDaTurma}
                        {turma
                            ? `: de ${turma.vagasDisponiveis} vaga(s) livre(s) passa para ${turma.vagasDisponiveis + 1}.`
                            : '.'}
                    </span>
                </div>
            )}
        </ModalConfirmacao>
    );
}
