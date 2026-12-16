import { cloneElement, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CabecalhoPagina from '../components/CabecalhoPagina';
import MensagemErro from '../components/MensagemErro';
import TurmasMapa from '../components/TurmasMapa';
import useTurmas from '../hooks/useTurmas';
import { TURNOS, buscarTurma, rotuloTurno } from '../services/turmaService';
import { salvarIndicacao } from '../services/indicacaoService';
import { ApiError } from '../services/api';
import { falar } from '../services/fala';
import { formatarTelefone, soDigitos } from '../utils/formatos';
import './Indicacao.css';

const FORM_VAZIO = {
    nomeInteressado: '',
    telefone: '',
    idade: '',
    bairroInteressado: '',
    quemIndicou: '',
    observacoes: '',
};

const PASSOS = [
    'Você preenche os dados básicos da pessoa interessada.',
    'Escolhe a turma mais próxima (ou deixa em aberto).',
    'Nossa equipe entra em contato pelo telefone informado.',
];

/** Mesmas regras do back-end, para avisar antes de enviar. */
function validar(form, turmaSelecionada, escolherDepois) {
    const erros = {};
    const nome = form.nomeInteressado.trim();
    if (nome.length < 3) erros.nomeInteressado = 'Informe o nome completo (pelo menos 3 letras).';
    else if (nome.length > 150) erros.nomeInteressado = 'O nome pode ter no máximo 150 caracteres.';

    const tel = soDigitos(form.telefone);
    if (tel.length < 10 || tel.length > 11) erros.telefone = 'Informe o telefone com DDD.';

    const idade = Number(form.idade);
    if (!form.idade) erros.idade = 'Informe a idade.';
    else if (!Number.isInteger(idade) || idade < 15 || idade > 120)
        erros.idade = 'A idade deve ficar entre 15 e 120 anos.';

    if (form.bairroInteressado.trim().length > 100) erros.bairroInteressado = 'Máximo de 100 caracteres.';
    if (form.quemIndicou.trim().length > 150) erros.quemIndicou = 'Máximo de 150 caracteres.';
    if (form.observacoes.trim().length > 500) erros.observacoes = 'Máximo de 500 caracteres.';

    if (!escolherDepois && !turmaSelecionada)
        erros.turma = 'Escolha uma turma no mapa ou marque "Escolher depois".';

    return erros;
}

/** Converte detalhes do ErroRespostaDTO ("campo: mensagem") em erros por campo. */
function errosDosDetalhes(detalhes) {
    const erros = {};
    detalhes.forEach((linha) => {
        const [campo, ...resto] = linha.split(':');
        if (resto.length && campo in FORM_VAZIO) erros[campo.trim()] = resto.join(':').trim();
    });
    return erros;
}

export default function Indicacao() {
    const [searchParams] = useSearchParams();
    const turmaIdInicial = searchParams.get('turmaId');

    const [form, setForm] = useState(FORM_VAZIO);
    const [turno, setTurno] = useState('');
    const [turmaSelecionada, setTurmaSelecionada] = useState(null);
    const [escolherDepois, setEscolherDepois] = useState(false);
    const [erros, setErros] = useState({});
    const [erroApi, setErroApi] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [enviada, setEnviada] = useState(null);

    const { turmas, carregando, erro: erroTurmas, recarregar } = useTurmas(turno);
    const turmasComVaga = useMemo(() => turmas.filter((t) => t.vagasDisponiveis > 0), [turmas]);

    // Veio de /turmas com ?turmaId=: já deixa a turma escolhida.
    useEffect(() => {
        if (!turmaIdInicial) return;
        const controle = new AbortController();
        buscarTurma(turmaIdInicial, controle.signal)
            .then((turma) => {
                if (turma?.ativa && turma.vagasDisponiveis > 0) setTurmaSelecionada(turma);
            })
            .catch(() => {});
        return () => controle.abort();
    }, [turmaIdInicial]);

    function alterar(campo, valor) {
        setForm((f) => ({ ...f, [campo]: valor }));
        if (erros[campo]) setErros((e) => ({ ...e, [campo]: undefined }));
    }

    function escolherTurma(turma) {
        setTurmaSelecionada(turma);
        setEscolherDepois(false);
        setErros((e) => ({ ...e, turma: undefined }));
    }

    function escolherPeloSelect(e) {
        const turma = turmasComVaga.find((t) => String(t.id) === e.target.value);
        if (turma) escolherTurma(turma);
        else setTurmaSelecionada(null);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setErroApi(null);

        const novosErros = validar(form, turmaSelecionada, escolherDepois);
        setErros(novosErros);
        if (Object.keys(novosErros).length > 0) {
            document.querySelector('.campo-invalido, .aviso-campo')?.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            });
            return;
        }

        const dados = {
            nomeInteressado: form.nomeInteressado.trim(),
            telefone: soDigitos(form.telefone),
            idade: Number(form.idade),
            bairroInteressado: form.bairroInteressado.trim() || undefined,
            quemIndicou: form.quemIndicou.trim() || undefined,
            observacoes: form.observacoes.trim() || undefined,
            turmaId: escolherDepois ? undefined : turmaSelecionada?.id,
        };

        setEnviando(true);
        try {
            const criada = await salvarIndicacao(dados);
            setEnviada(criada);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (err) {
            if (err instanceof ApiError) {
                setErros(errosDosDetalhes(err.detalhes));
                setErroApi(err);
            } else {
                setErroApi(new ApiError(0, 'Não foi possível enviar a indicação.'));
            }
        } finally {
            setEnviando(false);
        }
    }

    function novaIndicacao() {
        setForm(FORM_VAZIO);
        setTurmaSelecionada(null);
        setEscolherDepois(false);
        setErros({});
        setErroApi(null);
        setEnviada(null);
        recarregar();
    }

    return (
        <div className="pagina-publica">
            <Header />

            <main>
                <CabecalhoPagina
                    titulo="Indique alguém"
                    subtitulo="Todas as aulas são gratuitas e abertas."
                />

                <div className="indicacao-layout">
                    <aside className="indicacao-lateral">
                        <div className="como-funciona-titulo">
                            <h2>Como funciona:</h2>
                            <button
                                type="button"
                                className="btn-icone btn-icone-claro"
                                onClick={() =>
                                    falar(`Como funciona. ${PASSOS.map((p, i) => `${i + 1}. ${p}`).join(' ')}`)
                                }
                                aria-label="Ouvir como funciona"
                                title="Ouvir como funciona"
                            >
                                <i className="bx bx-volume-full"></i>
                            </button>
                        </div>

                        <ol className="como-funciona-passos">
                            {PASSOS.map((passo) => (
                                <li key={passo}>{passo}</li>
                            ))}
                        </ol>

                        <div className="aviso-dados">
                            Não se preocupe. Os dados são usados apenas para contato da equipe pedagógica.
                        </div>

                        <img
                            className="indicacao-foto"
                            src="/assets/images/relato-1.jpg"
                            alt="Senhora lendo um livro"
                        />
                    </aside>

                    <section className="indicacao-conteudo">
                        {enviada ? (
                            <div className="indicacao-sucesso" role="status">
                                <i className="bx bxs-check-circle"></i>
                                <h2>Indicação enviada!</h2>
                                <p>
                                    Recebemos a indicação de <strong>{enviada.nomeInteressado}</strong>
                                    {enviada.turmaNomeLocal
                                        ? ` para a turma ${enviada.turmaNomeLocal} (${rotuloTurno(enviada.turmaTurno)}).`
                                        : '.'}{' '}
                                    Nossa equipe vai ligar para o telefone informado.
                                </p>
                                <div className="indicacao-sucesso-botoes">
                                    <button type="button" className="btn-enviar" onClick={novaIndicacao}>
                                        Fazer outra indicação
                                    </button>
                                    <Link to="/turmas" className="link-voltar">
                                        Ver turmas
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <form className="form-indicacao" onSubmit={handleSubmit} noValidate>
                                {/* -------- Quem vai estudar -------- */}
                                <fieldset>
                                    <legend>QUEM VAI ESTUDAR?</legend>

                                    <Campo id="nomeInteressado" rotulo="NOME COMPLETO:" erro={erros.nomeInteressado}>
                                        <input
                                            id="nomeInteressado"
                                            autoComplete="name"
                                            value={form.nomeInteressado}
                                            onChange={(e) => alterar('nomeInteressado', e.target.value)}
                                            maxLength={150}
                                        />
                                    </Campo>

                                    <div className="linha-dupla">
                                        <Campo id="telefone" rotulo="TELEFONE:" erro={erros.telefone}>
                                            <input
                                                id="telefone"
                                                type="tel"
                                                inputMode="numeric"
                                                autoComplete="tel"
                                                placeholder="(74) 99999-0000"
                                                value={form.telefone}
                                                onChange={(e) => alterar('telefone', formatarTelefone(e.target.value))}
                                            />
                                        </Campo>
                                        <Campo id="idade" rotulo="IDADE:" erro={erros.idade} curto>
                                            <input
                                                id="idade"
                                                type="number"
                                                inputMode="numeric"
                                                min={15}
                                                max={120}
                                                value={form.idade}
                                                onChange={(e) => alterar('idade', e.target.value)}
                                            />
                                        </Campo>
                                    </div>

                                    <Campo id="bairroInteressado" rotulo="BAIRRO:" erro={erros.bairroInteressado}>
                                        <input
                                            id="bairroInteressado"
                                            value={form.bairroInteressado}
                                            onChange={(e) => alterar('bairroInteressado', e.target.value)}
                                            maxLength={100}
                                        />
                                    </Campo>
                                </fieldset>

                                {/* -------- Preferência de turma -------- */}
                                <fieldset>
                                    <legend>PREFERÊNCIA DE TURMA</legend>

                                    <div className="turma-filtro-linha">
                                        <span className="texto-pequeno">ESCOLHA UMA TURMA PRÓXIMA</span>
                                        <label className="filtro-turno" htmlFor="indicacao-turno">
                                            Turno
                                            <select
                                                id="indicacao-turno"
                                                value={turno}
                                                onChange={(e) => setTurno(e.target.value)}
                                            >
                                                <option value="">TODOS</option>
                                                {TURNOS.map((t) => (
                                                    <option key={t.valor} value={t.valor}>
                                                        {t.rotulo.toUpperCase()}
                                                    </option>
                                                ))}
                                            </select>
                                        </label>
                                    </div>

                                    <div className={`indicacao-mapa ${escolherDepois ? 'desativado' : ''}`}>
                                        {erroTurmas ? (
                                            <MensagemErro erro={erroTurmas} onTentarDeNovo={recarregar} />
                                        ) : (
                                            <TurmasMapa
                                                turmas={turmasComVaga}
                                                selecionadaId={turmaSelecionada?.id ?? null}
                                                textoAcao="Escolher Turma"
                                                onAcao={escolherTurma}
                                            />
                                        )}
                                    </div>

                                    <label className="select-turma" htmlFor="select-turma">
                                        <span className="texto-pequeno">OU ESCOLHA NA LISTA:</span>
                                        <select
                                            id="select-turma"
                                            value={turmaSelecionada ? String(turmaSelecionada.id) : ''}
                                            onChange={escolherPeloSelect}
                                            disabled={escolherDepois || carregando}
                                        >
                                            <option value="">
                                                {carregando ? 'Carregando turmas...' : 'Selecione uma turma'}
                                            </option>
                                            {turmaSelecionada &&
                                                !turmasComVaga.some((t) => t.id === turmaSelecionada.id) && (
                                                    <option value={String(turmaSelecionada.id)}>
                                                        {turmaSelecionada.nomeLocal}
                                                    </option>
                                                )}
                                            {turmasComVaga.map((t) => (
                                                <option key={t.id} value={String(t.id)}>
                                                    {t.nomeLocal} - {t.bairro} ({rotuloTurno(t.turno)})
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    {turmaSelecionada && !escolherDepois && (
                                        <p className="turma-escolhida">
                                            <i className="bx bxs-map"></i> Turma escolhida:{' '}
                                            <strong>{turmaSelecionada.nomeLocal}</strong> ({turmaSelecionada.bairro},{' '}
                                            {rotuloTurno(turmaSelecionada.turno)})
                                        </p>
                                    )}

                                    <label className="escolher-depois" htmlFor="escolher-depois">
                                        Escolher depois
                                        <input
                                            id="escolher-depois"
                                            type="checkbox"
                                            className="check-grande"
                                            checked={escolherDepois}
                                            onChange={(e) => {
                                                setEscolherDepois(e.target.checked);
                                                setErros((er) => ({ ...er, turma: undefined }));
                                            }}
                                        />
                                    </label>

                                    {erros.turma && <p className="aviso-campo">{erros.turma}</p>}
                                </fieldset>

                                {/* -------- Quem está indicando -------- */}
                                <fieldset>
                                    <legend>QUEM ESTÁ INDICANDO?</legend>

                                    <Campo
                                        id="quemIndicou"
                                        rotulo="NOME:"
                                        dica="Deixe em branco se for você mesmo"
                                        erro={erros.quemIndicou}
                                        empilhado
                                    >
                                        <input
                                            id="quemIndicou"
                                            value={form.quemIndicou}
                                            onChange={(e) => alterar('quemIndicou', e.target.value)}
                                            maxLength={150}
                                        />
                                    </Campo>

                                    <Campo
                                        id="observacoes"
                                        rotulo="OBSERVAÇÕES:"
                                        dica="Ex.: melhor horário para ligar, acessibilidade, etc."
                                        erro={erros.observacoes}
                                        empilhado
                                    >
                                        <textarea
                                            id="observacoes"
                                            rows={5}
                                            value={form.observacoes}
                                            onChange={(e) => alterar('observacoes', e.target.value)}
                                            maxLength={500}
                                        />
                                    </Campo>
                                </fieldset>

                                {erroApi && <MensagemErro erro={erroApi} />}

                                <div className="enviar-linha">
                                    <button type="submit" className="btn-enviar" disabled={enviando}>
                                        {enviando ? 'Enviando...' : 'Enviar Indicação'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </section>
                </div>
            </main>

            <Footer />
        </div>
    );
}

/** Rótulo + campo + mensagem de erro. */
function Campo({ id, rotulo, dica, erro, curto = false, empilhado = false, children }) {
    const idErro = `${id}-erro`;
    const idDica = `${id}-dica`;
    return (
        <div
            className={`campo ${curto ? 'campo-curto' : ''} ${empilhado ? 'campo-empilhado' : ''} ${erro ? 'campo-invalido' : ''}`}
        >
            <label htmlFor={id}>{rotulo}</label>
            <div className="campo-entrada">
                {dica && (
                    <small id={idDica} className="campo-dica">
                        {dica}
                    </small>
                )}
                {cloneElement(children, {
                    'aria-invalid': erro ? 'true' : undefined,
                    'aria-describedby':
                        [dica ? idDica : null, erro ? idErro : null].filter(Boolean).join(' ') || undefined,
                })}
                {erro && (
                    <small id={idErro} className="campo-erro">
                        {erro}
                    </small>
                )}
            </div>
        </div>
    );
}
