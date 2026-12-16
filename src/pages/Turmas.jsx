import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CabecalhoPagina from '../components/CabecalhoPagina';
import MensagemErro from '../components/MensagemErro';
import TurmasMapa from '../components/TurmasMapa';
import useTurmas from '../hooks/useTurmas';
import { TURNOS, rotuloTurno } from '../services/turmaService';
import { falar } from '../services/fala';
import './Turmas.css';

function normalizar(texto) {
    return (texto ?? '')
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase();
}

function textoDaTurma(turma) {
    return (
        `${turma.nomeLocal}. Bairro: ${turma.bairro}. Turno: ${rotuloTurno(turma.turno)}. ` +
        `Endereço: ${turma.endereco}. ${turma.vagasDisponiveis} vagas disponíveis.`
    );
}

export default function Turmas() {
    const navigate = useNavigate();
    const [busca, setBusca] = useState('');
    const [turno, setTurno] = useState('');
    const [somenteComVaga, setSomenteComVaga] = useState(false);
    const [focoId, setFocoId] = useState(null);

    const { turmas, carregando, erro, recarregar } = useTurmas(turno);

    const turmasFiltradas = useMemo(() => {
        const termo = normalizar(busca.trim());
        return turmas.filter((t) => {
            if (somenteComVaga && !(t.vagasDisponiveis > 0)) return false;
            if (!termo) return true;
            return [t.nomeLocal, t.bairro, t.endereco].some((campo) =>
                normalizar(campo).includes(termo)
            );
        });
    }, [turmas, busca, somenteComVaga]);

    function irParaIndicacao(turma) {
        navigate(`/indicar?turmaId=${turma.id}`);
    }

    return (
        <div className="pagina-publica">
            <Header />

            <main>
                <CabecalhoPagina
                    titulo="Encontre uma turma perto de você"
                    subtitulo="Todas as aulas são gratuitas e abertas."
                />

                <section className="turmas-filtros" aria-label="Filtros de turmas">
                    <div className="campo-busca">
                        <label htmlFor="busca-turma" className="visualmente-oculto">
                            Procurar turma por nome, bairro ou endereço
                        </label>
                        <input
                            id="busca-turma"
                            type="search"
                            placeholder="Procurar Turma"
                            value={busca}
                            onChange={(e) => setBusca(e.target.value)}
                        />
                        <i className="bx bx-search" aria-hidden="true"></i>
                    </div>

                    <div className="filtros-direita">
                        <label className="filtro-turno" htmlFor="filtro-turno">
                            Turno
                            <select
                                id="filtro-turno"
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

                        <label className="filtro-vaga" htmlFor="filtro-vaga">
                            Com Vaga
                            <input
                                id="filtro-vaga"
                                type="checkbox"
                                checked={somenteComVaga}
                                onChange={(e) => setSomenteComVaga(e.target.checked)}
                            />
                        </label>
                    </div>
                </section>

                <section className="turmas-painel-wrapper">
                    <div className="turmas-painel">
                        <div className="turmas-lista-box">
                            <h2>TURMAS:</h2>

                            <div className="turmas-lista" aria-live="polite" aria-busy={carregando}>
                                {carregando && <p className="turmas-status">Carregando turmas...</p>}

                                {!carregando && erro && (
                                    <MensagemErro erro={erro} onTentarDeNovo={recarregar} />
                                )}

                                {!carregando && !erro && turmasFiltradas.length === 0 && (
                                    <p className="turmas-status">
                                        Nenhuma turma encontrada com esses filtros.
                                    </p>
                                )}

                                {!carregando &&
                                    !erro &&
                                    turmasFiltradas.map((turma) => {
                                        const comVaga = turma.vagasDisponiveis > 0;
                                        const temLocal =
                                            typeof turma.latitude === 'number' &&
                                            typeof turma.longitude === 'number';
                                        return (
                                            <article
                                                key={turma.id}
                                                className={`turma-card ${focoId === turma.id ? 'em-foco' : ''}`}
                                            >
                                                <h3>{turma.nomeLocal}</h3>
                                                <p>Bairro: {turma.bairro}</p>
                                                <p>Turno: {rotuloTurno(turma.turno)}</p>
                                                <p>Endereço: {turma.endereco}</p>
                                                <p>
                                                    Vagas:{' '}
                                                    {comVaga
                                                        ? `${turma.vagasDisponiveis} disponíveis`
                                                        : 'turma lotada'}
                                                </p>

                                                <div className="turma-card-icones">
                                                    <button
                                                        type="button"
                                                        className="btn-icone"
                                                        onClick={() => falar(textoDaTurma(turma))}
                                                        title="Ouvir os dados desta turma"
                                                        aria-label={`Ouvir os dados da turma ${turma.nomeLocal}`}
                                                    >
                                                        <i className="bx bx-volume-full"></i>
                                                    </button>
                                                    {temLocal && (
                                                        <button
                                                            type="button"
                                                            className="btn-icone"
                                                            onClick={() => setFocoId(turma.id)}
                                                            title="Ver no mapa"
                                                            aria-label={`Ver ${turma.nomeLocal} no mapa`}
                                                        >
                                                            <i className="bx bx-map"></i>
                                                        </button>
                                                    )}
                                                </div>

                                                <button
                                                    type="button"
                                                    className="btn-acao-turma"
                                                    disabled={!comVaga}
                                                    onClick={() => irParaIndicacao(turma)}
                                                >
                                                    Indicação <i className="bx bx-right-arrow-alt"></i>
                                                </button>
                                            </article>
                                        );
                                    })}
                            </div>
                        </div>

                        <div className="turmas-mapa-box">
                            <TurmasMapa
                                turmas={turmasFiltradas}
                                selecionadaId={focoId}
                                focoId={focoId}
                                textoAcao="Indicação"
                                onAcao={irParaIndicacao}
                            />
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
