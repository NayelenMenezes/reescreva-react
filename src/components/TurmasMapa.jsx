import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { rotuloTurno } from '../services/turmaService';
import './TurmasMapa.css';

const CENTRO_IRECE = [-11.3036, -41.8553];

function criarIcone(selecionado) {
    return L.divIcon({
        className: `marcador-turma${selecionado ? ' selecionado' : ''}`,
        html: '<i class="bx bxs-map"></i>',
        iconSize: [36, 36],
        iconAnchor: [18, 34],
        popupAnchor: [0, -30],
    });
}

const ICONE = criarIcone(false);
const ICONE_SELECIONADO = criarIcone(true);

function temCoordenadas(turma) {
    return typeof turma.latitude === 'number' && typeof turma.longitude === 'number';
}

/** Botões + e - no estilo do Figma (os controles padrão do Leaflet ficam desligados). */
function ControlesZoom() {
    const map = useMap();
    const ref = useRef(null);

    useEffect(() => {
        if (ref.current) {
            L.DomEvent.disableClickPropagation(ref.current);
        }
    }, []);

    return (
        <div className="mapa-zoom" ref={ref}>
            <button type="button" onClick={() => map.zoomIn()} aria-label="Aproximar mapa">
                <i className="bx bx-plus"></i>
            </button>
            <button type="button" onClick={() => map.zoomOut()} aria-label="Afastar mapa">
                <i className="bx bx-minus"></i>
            </button>
        </div>
    );
}

/** Enquadra o mapa nas turmas sempre que a lista (filtrada) mudar. */
function AjustarLimites({ turmas }) {
    const map = useMap();
    const chave = turmas.map((t) => t.id).join(',');

    useEffect(() => {
        if (turmas.length === 0) {
            map.setView(CENTRO_IRECE, 13);
            return;
        }
        if (turmas.length === 1) {
            map.setView([turmas[0].latitude, turmas[0].longitude], 15);
            return;
        }
        const limites = L.latLngBounds(turmas.map((t) => [t.latitude, t.longitude]));
        map.fitBounds(limites, { padding: [40, 40], maxZoom: 15 });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chave, map]);

    return null;
}

/** Leva o mapa até a turma escolhida na lista e abre o balão dela. */
function FocarTurma({ turma, marcadores }) {
    const map = useMap();

    useEffect(() => {
        if (!turma || !temCoordenadas(turma)) return;
        map.flyTo([turma.latitude, turma.longitude], Math.max(map.getZoom(), 15), { duration: 0.6 });
        const marcador = marcadores.current[turma.id];
        if (marcador) {
            setTimeout(() => marcador.openPopup(), 650);
        }
    }, [turma, map, marcadores]);

    return null;
}

/**
 * Mapa das turmas (OpenStreetMap + Leaflet).
 * - turmas: lista vinda da API (só as que têm latitude/longitude aparecem)
 * - selecionadaId: turma destacada
 * - textoAcao / onAcao: botão laranja dentro do balão (ex.: "Indicação", "Escolher turma")
 */
export default function TurmasMapa({
    turmas,
    selecionadaId = null,
    focoId = null,
    textoAcao = 'Indicação',
    onAcao,
    className = '',
}) {
    const marcadores = useRef({});
    const comCoordenadas = useMemo(() => turmas.filter(temCoordenadas), [turmas]);
    const semCoordenadas = turmas.length - comCoordenadas.length;
    const turmaFoco = useMemo(
        () => comCoordenadas.find((t) => t.id === focoId) ?? null,
        [comCoordenadas, focoId]
    );

    return (
        <div className={`mapa-turmas ${className}`}>
            <MapContainer
                center={CENTRO_IRECE}
                zoom={13}
                zoomControl={false}
                scrollWheelZoom={false}
                className="mapa-turmas-leaflet"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <ControlesZoom />
                <AjustarLimites turmas={comCoordenadas} />
                <FocarTurma turma={turmaFoco} marcadores={marcadores} />

                {comCoordenadas.map((turma) => {
                    const comVaga = turma.vagasDisponiveis > 0;
                    return (
                        <Marker
                            key={turma.id}
                            position={[turma.latitude, turma.longitude]}
                            icon={turma.id === selecionadaId ? ICONE_SELECIONADO : ICONE}
                            ref={(m) => {
                                if (m) marcadores.current[turma.id] = m;
                            }}
                        >
                            <Popup>
                                <div className="popup-turma">
                                    <div className="popup-tags">
                                        <span className="popup-categoria">EDUCAÇÃO</span>
                                        <span className={`popup-badge ${comVaga ? 'com-vaga' : 'sem-vaga'}`}>
                                            {comVaga ? 'Com vagas' : 'Lotada'}
                                        </span>
                                    </div>
                                    <strong className="popup-nome">{turma.nomeLocal}</strong>
                                    <p className="popup-info">
                                        {turma.bairro} · {rotuloTurno(turma.turno)}
                                        <br />
                                        {turma.endereco}
                                        <br />
                                        Vagas: {turma.vagasDisponiveis} disponíveis
                                    </p>
                                    {onAcao && (
                                        <button
                                            type="button"
                                            className="btn-acao-turma"
                                            disabled={!comVaga}
                                            onClick={() => onAcao(turma)}
                                        >
                                            {textoAcao} <i className="bx bx-right-arrow-alt"></i>
                                        </button>
                                    )}
                                </div>
                            </Popup>
                        </Marker>
                    );
                })}
            </MapContainer>

            {semCoordenadas > 0 && (
                <p className="mapa-aviso">
                    {semCoordenadas === 1
                        ? '1 turma ainda não tem localização no mapa.'
                        : `${semCoordenadas} turmas ainda não têm localização no mapa.`}
                </p>
            )}
        </div>
    );
}
