import './CabecalhoPagina.css';

/** Faixa de título usada nas páginas públicas (Turmas, Indique alguém). */
export default function CabecalhoPagina({ titulo, subtitulo }) {
    return (
        <section className="cabecalho-pagina">
            <h1>{titulo}</h1>
            {subtitulo && <p>{subtitulo}</p>}
        </section>
    );
}
