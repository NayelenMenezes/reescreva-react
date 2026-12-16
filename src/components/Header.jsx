import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from './Navbar';
import { useAuth } from '../context/auth';
import './Header.css';

export default function Header() {
    const { usuario } = useAuth();
    const [altoContraste, setAltoContraste] = useState(false);
    const [tamanhoFonte, setTamanhoFonte] = useState(100);
    const [lendo, setLendo] = useState(false);
    const [vozes, setVozes] = useState([]);
    const [vozSelecionada, setVozSelecionada] = useState(
        () => localStorage.getItem('reescreva-voz') || ''
    );

    useEffect(() => {
        if (!('speechSynthesis' in window)) return;

        function carregarVozes() {
            const todasVozes = window.speechSynthesis.getVoices();
            const vozesPt = todasVozes.filter((v) =>
                v.lang.toLowerCase().includes('pt')
            );
            const listaFinal = vozesPt.length > 0 ? vozesPt : todasVozes;
            setVozes(listaFinal);

            if (listaFinal.length > 0 && !localStorage.getItem('reescreva-voz')) {
                setVozSelecionada(listaFinal[0].voiceURI);
                localStorage.setItem('reescreva-voz', listaFinal[0].voiceURI);
            }
        }

        carregarVozes();
        window.speechSynthesis.onvoiceschanged = carregarVozes;

        return () => {
            window.speechSynthesis.cancel();
        };
    }, []);

    useEffect(() => {
        if (altoContraste) {
            document.body.classList.add('alto-contraste');
        } else {
            document.body.classList.remove('alto-contraste');
        }
    }, [altoContraste]);

    useEffect(() => {
        document.documentElement.style.fontSize = `${tamanhoFonte}%`;
    }, [tamanhoFonte]);

    function handleTrocarVoz(e) {
        const novaVoz = e.target.value;
        setVozSelecionada(novaVoz);
        localStorage.setItem('reescreva-voz', novaVoz);
        window.speechSynthesis.cancel();
        setLendo(false);
    }

    function aumentarFonte() {
        setTamanhoFonte((prev) => Math.min(prev + 10, 140));
    }

    function diminuirFonte() {
        setTamanhoFonte((prev) => Math.max(prev - 10, 90));
    }

    function alternarLeituraPagina() {
        if (!('speechSynthesis' in window)) {
            alert('Seu navegador não suporta leitura de voz.');
            return;
        }

        if (lendo) {
            window.speechSynthesis.cancel();
            setLendo(false);
            return;
        }

        const textoPrincipal =
            document.querySelector('main')?.innerText ||
            'Bem-vindo ao Reescreva. Nunca é tarde para aprender.';
        const fala = new SpeechSynthesisUtterance(textoPrincipal);
        fala.lang = 'pt-BR';

        const vozObj = vozes.find((v) => v.voiceURI === vozSelecionada);
        if (vozObj) fala.voice = vozObj;

        fala.onend = () => setLendo(false);
        fala.onerror = () => setLendo(false);

        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(fala);
        setLendo(true);
    }

    return (
        <header className="header-principal">
            <div className="barra-acessibilidade">
                {vozes.length > 0 && (
                    <select
                        className="seletor-voz"
                        value={vozSelecionada}
                        onChange={handleTrocarVoz}
                        aria-label="Selecionar voz da leitura"
                        title="Escolher voz"
                    >
                        {vozes.map((voz) => (
                            <option key={voz.voiceURI} value={voz.voiceURI}>
                                {voz.name.replace('Microsoft ', '').replace('Google ', '')}
                            </option>
                        ))}
                    </select>
                )}

                <button
                    type="button"
                    className="btn-acessibilidade btn-contraste"
                    onClick={() => setAltoContraste(!altoContraste)}
                    aria-pressed={altoContraste}
                >
                    <span>TT</span> ALTO CONTRASTE
                </button>
                <button
                    type="button"
                    className="btn-acessibilidade btn-circulo"
                    onClick={aumentarFonte}
                    title="Aumentar tamanho da letra"
                >
                    A+
                </button>
                <button
                    type="button"
                    className="btn-acessibilidade btn-circulo"
                    onClick={diminuirFonte}
                    title="Diminuir tamanho da letra"
                >
                    A-
                </button>
                <button
                    type="button"
                    className="btn-acessibilidade btn-circulo"
                    onClick={alternarLeituraPagina}
                    title={lendo ? 'Parar leitura' : 'Ouvir conteúdo da página'}
                >
                    <i className={`bx ${lendo ? 'bx-stop-circle' : 'bx-volume-full'}`}></i>
                </button>
            </div>

            <div className="header-conteudo">
                <Link className="logo-texto" to="/">
                    REESCREVA<span>.COM</span>
                </Link>

                <Navbar />

                {usuario ? (
                    <Link className="btn-login" to="/admin">
                        <i className="bx bxs-dashboard"></i> ÁREA ADMIN
                    </Link>
                ) : (
                    <Link className="btn-login" to="/login">
                        <i className="bx bxs-user"></i> LOGIN
                    </Link>
                )}
            </div>
        </header>
    );
}