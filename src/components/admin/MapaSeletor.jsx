import { useEffect, useMemo } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '../TurmasMapa.css';

const CENTRO_IRECE = [-11.3036, -41.8553];

const ICONE = L.divIcon({
    className: 'marcador-turma selecionado',
    html: '<i class="bx bxs-map"></i>',
    iconSize: [36, 36],
    iconAnchor: [18, 34],
});

function arredondar(valor) {
    return Math.round(valor * 1e6) / 1e6;
}

function CliqueNoMapa({ onEscolher }) {
    useMapEvents({
        click(e) {
            onEscolher(arredondar(e.latlng.lat), arredondar(e.latlng.lng));
        },
    });
    return null;
}

/** Recentraliza quando as coordenadas mudam por fora (ex.: digitadas). */
function Acompanhar({ posicao }) {
    const map = useMap();
    useEffect(() => {
        if (posicao && !map.getBounds().contains(posicao)) {
            map.setView(posicao, Math.max(map.getZoom(), 15));
        }
    }, [posicao, map]);
    return null;
}

/**
 * Mapa para marcar a localização da turma.
 * Clique define o ponto; o marcador também pode ser arrastado.
 */
export default function MapaSeletor({ latitude, longitude, onChange }) {
    const posicao = useMemo(
        () => (typeof latitude === 'number' && typeof longitude === 'number' ? [latitude, longitude] : null),
        [latitude, longitude]
    );

    return (
        <div className="mapa-seletor">
            <MapContainer
                center={posicao ?? CENTRO_IRECE}
                zoom={posicao ? 16 : 14}
                scrollWheelZoom={false}
                style={{ width: '100%', height: '100%' }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <CliqueNoMapa onEscolher={onChange} />
                <Acompanhar posicao={posicao} />
                {posicao && (
                    <Marker
                        position={posicao}
                        icon={ICONE}
                        draggable
                        eventHandlers={{
                            dragend(e) {
                                const p = e.target.getLatLng();
                                onChange(arredondar(p.lat), arredondar(p.lng));
                            },
                        }}
                    />
                )}
            </MapContainer>
        </div>
    );
}
