import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import './Home.css';

const relatos = [
    {
        id: 1,
        imagem: '/assets/images/relato-1.jpg',
        texto:
            'Voltar a estudar depois dos 65 anos parecia impossível, mas hoje consigo ler minhas receitas médicas e mandar mensagens para os meus netos sem pedir ajuda.',
        autor: 'Dona Helena, 68 anos',
    },
    {
        id: 2,
        imagem: '/assets/images/relato-2.jpg',
        texto:
            'As aulas têm paciência e respeito pelo nosso tempo. Aprender a assinar meu nome completo com segurança foi uma das maiores alegrias da minha vida.',
        autor: 'Sr. Antônio, 72 anos',
    },
    {
        id: 3,
        imagem: '/assets/images/relato-3.jpg',
        texto:
            'Minha filha me indicou uma turma perto de casa. Hoje leio placas de ônibus, anotações e sinto muito orgulho de cada palavra nova que descubro.',
        autor: 'Dona Raimunda, 61 anos',
    },
];

export default function Home() {
    const [indiceAtual, setIndiceAtual] = useState(0);
    const [statusFala, setStatusFala] = useState('parado'); // 'parado' | 'falando' | 'pausado'
    const relatoAtual = relatos[indiceAtual];

    useEffect(() => {
        return () => {
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);

    function pararFala() {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        setStatusFala('parado');
    }

    function anterior() {
        pararFala();
        setIndiceAtual((prev) => (prev === 0 ? relatos.length - 1 : prev - 1));
    }

    function proximo() {
        pararFala();
        setIndiceAtual((prev) => (prev === relatos.length - 1 ? 0 : prev + 1));
    }

    function irParaSlide(idx) {
        pararFala();
        setIndiceAtual(idx);
    }

    function alternarFalaRelato() {
        if (!('speechSynthesis' in window)) {
            alert('Seu navegador não suporta leitura de voz.');
            return;
        }

        if (statusFala === 'falando') {
            window.speechSynthesis.pause();
            setStatusFala('pausado');
            return;
        }

        if (statusFala === 'pausado') {
            window.speechSynthesis.resume();
            setStatusFala('falando');
            return;
        }

        window.speechSynthesis.cancel();
        const fala = new SpeechSynthesisUtterance(
            `${relatoAtual.texto}. Relato de ${relatoAtual.autor}`
        );
        fala.lang = 'pt-BR';

        const vozSalva = localStorage.getItem('reescreva-voz');
        if (vozSalva) {
            const vozObj = window.speechSynthesis
                .getVoices()
                .find((v) => v.voiceURI === vozSalva);
            if (vozObj) fala.voice = vozObj;
        }

        fala.onend = () => setStatusFala('parado');
        fala.onerror = () => setStatusFala('parado');

        window.speechSynthesis.speak(fala);
        setStatusFala('falando');
    }

    return (
        <div className="home-page">
            <Header />

            <main>
                {/* Seção Hero */}
                <section
                    className="hero-section"
                    style={{
                        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.65)), url('/assets/images/hero-livro.jpg')`,
                    }}
                >
                    <div className="hero-conteudo">
                        <h1>NUNCA É TARDE PARA APRENDER</h1>
                        <div className="hero-botoes">
                            <Link className="btn-hero" to="/em-breve">
                                ACHE UMA TURMA
                            </Link>
                            <Link className="btn-hero" to="/em-breve">
                                INDIQUE ALGUÉM
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Seção Carrossel de Relatos */}
                <section className="relatos-section">
                    <div className="relato-card">
                        <div className="relato-grid">
                            <div className="relato-foto-wrapper">
                                <img
                                    src={relatoAtual.imagem}
                                    alt={`Foto de ${relatoAtual.autor}`}
                                    className="relato-foto"
                                />
                            </div>

                            <div className="relato-texto-wrapper">
                                <p className="relato-citacao">“{relatoAtual.texto}”</p>
                                <p className="relato-autor">— {relatoAtual.autor}</p>
                            </div>
                        </div>

                        <div className="relato-controles">
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <button
                                    type="button"
                                    className="btn-audio-relato"
                                    onClick={alternarFalaRelato}
                                    title={
                                        statusFala === 'falando'
                                            ? 'Pausar leitura'
                                            : statusFala === 'pausado'
                                                ? 'Continuar leitura'
                                                : 'Ouvir este relato'
                                    }
                                >
                                    <i
                                        className={`bx ${statusFala === 'falando'
                                                ? 'bx-pause'
                                                : statusFala === 'pausado'
                                                    ? 'bx-play'
                                                    : 'bx-volume-full'
                                            }`}
                                    ></i>
                                </button>

                                {statusFala !== 'parado' && (
                                    <button
                                        type="button"
                                        className="btn-audio-relato"
                                        onClick={pararFala}
                                        title="Parar leitura"
                                    >
                                        <i className="bx bx-stop"></i>
                                    </button>
                                )}
                            </div>

                            <div className="relato-navegacao">
                                <button
                                    type="button"
                                    className="btn-seta"
                                    onClick={anterior}
                                    aria-label="Relato anterior"
                                >
                                    <i className="bx bx-left-arrow-alt"></i>
                                </button>

                                <div className="relato-bolinhas">
                                    {relatos.map((item, idx) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            className={`bolinha ${idx === indiceAtual ? 'ativa' : ''}`}
                                            onClick={() => irParaSlide(idx)}
                                            aria-label={`Ir para relato ${idx + 1}`}
                                        />
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    className="btn-seta"
                                    onClick={proximo}
                                    aria-label="Próximo relato"
                                >
                                    <i className="bx bx-right-arrow-alt"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}