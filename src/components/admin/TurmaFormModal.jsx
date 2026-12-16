import { useState } from 'react';
import Modal from './Modal';
import MapaSeletor from './MapaSeletor';
import MensagemErro from '../MensagemErro';
import { ApiError } from '../../services/api';
import { TURNOS, atualizarTurma, cadastrarTurma } from '../../services/turmaService';
import { buscarCep } from '../../services/enderecoService';
import { errosPorCampo, soDigitos } from '../../utils/formatos';

const CAMPOS = ['nomeLocal', 'bairro', 'endereco', 'turno', 'vagasTotais', 'latitude', 'longitude', 'ativa'];

function formatarCep(valor) {
    const d = soDigitos(valor).slice(0, 8);
    return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

function paraNumero(texto) {
    if (texto === '' || texto === null || texto === undefined) return null;
    const n = Number(String(texto).replace(',', '.'));
    return Number.isFinite(n) ? n : NaN;
}

function estadoInicial(turma) {
    return {
        nomeLocal: turma?.nomeLocal ?? '',
        turno: turma?.turno ?? '',
        vagasTotais: turma?.vagasTotais != null ? String(turma.vagasTotais) : '',
        bairro: turma?.bairro ?? '',
        endereco: turma?.endereco ?? '',
        latitude: turma?.latitude != null ? String(turma.latitude) : '',
        longitude: turma?.longitude != null ? String(turma.longitude) : '',
        ativa: turma?.ativa ?? true,
    };
}

function validar(form, vagasOcupadas) {
    const e = {};
    const nome = form.nomeLocal.trim();
    if (nome.length < 3 || nome.length > 150) e.nomeLocal = 'Informe o nome do local (3 a 150 caracteres).';
    if (!form.turno) e.turno = 'Escolha o turno.';
    if (!form.bairro.trim()) e.bairro = 'Informe o bairro.';
    else if (form.bairro.trim().length > 100) e.bairro = 'Máximo de 100 caracteres.';
    if (!form.endereco.trim()) e.endereco = 'Informe o endereço.';
    else if (form.endereco.trim().length > 255) e.endereco = 'Máximo de 255 caracteres.';

    const vagas = Number(form.vagasTotais);
    if (!Number.isInteger(vagas) || vagas < 1) e.vagasTotais = 'Informe um número inteiro de vagas (mínimo 1).';
    else if (vagas < vagasOcupadas)
        e.vagasTotais = `Já existem ${vagasOcupadas} matriculado(s). O total não pode ser menor que isso.`;

    const lat = paraNumero(form.latitude);
    const lng = paraNumero(form.longitude);
    if ((lat === null) !== (lng === null)) e.latitude = 'Preencha latitude e longitude juntas, ou deixe as duas vazias.';
    else if (Number.isNaN(lat) || (lat !== null && (lat < -90 || lat > 90))) e.latitude = 'Latitude inválida.';
    else if (Number.isNaN(lng) || (lng !== null && (lng < -180 || lng > 180))) e.longitude = 'Longitude inválida.';

    return e;
}

/** Cadastro (turma = null) ou edição de turma. */
export default function TurmaFormModal({ turma, onFechar, onSalvo }) {
    const editando = Boolean(turma);
    const vagasOcupadas = turma?.vagasOcupadas ?? 0;

    const [form, setForm] = useState(() => estadoInicial(turma));
    const [erros, setErros] = useState({});
    const [erroApi, setErroApi] = useState(null);
    const [salvando, setSalvando] = useState(false);

    const [cep, setCep] = useState('');
    const [buscandoCep, setBuscandoCep] = useState(false);
    const [infoCep, setInfoCep] = useState(null); // { tipo: 'ok'|'erro', texto }

    function alterar(campo, valor) {
        setForm((f) => ({ ...f, [campo]: valor }));
        if (erros[campo]) setErros((e) => ({ ...e, [campo]: undefined }));
    }

    async function procurarCep() {
        const digitos = soDigitos(cep);
        if (digitos.length !== 8) {
            setInfoCep({ tipo: 'erro', texto: 'O CEP precisa ter 8 números.' });
            return;
        }
        setBuscandoCep(true);
        setInfoCep(null);
        try {
            const end = await buscarCep(digitos);
            setForm((f) => ({
                ...f,
                bairro: end.bairro || f.bairro,
                endereco: end.logradouro ? `${end.logradouro}, ` : f.endereco,
            }));
            setErros((e) => ({ ...e, bairro: undefined, endereco: undefined }));
            setInfoCep({
                tipo: 'ok',
                texto: `${end.localidade}/${end.uf}. Confira o bairro e complete o número no endereço.`,
            });
        } catch (err) {
            let texto = 'Não foi possível buscar o CEP. Preencha o endereço manualmente.';
            if (err instanceof ApiError && err.status === 404) texto = 'CEP não encontrado. Confira os números.';
            if (err instanceof ApiError && err.status === 503)
                texto = 'O serviço de CEP está fora do ar. Preencha o endereço manualmente.';
            setInfoCep({ tipo: 'erro', texto });
        } finally {
            setBuscandoCep(false);
        }
    }

    async function salvar(e) {
        e.preventDefault();
        setErroApi(null);
        const novosErros = validar(form, vagasOcupadas);
        setErros(novosErros);
        if (Object.keys(novosErros).length > 0) return;

        const corpo = {
            nomeLocal: form.nomeLocal.trim(),
            turno: form.turno,
            vagasTotais: Number(form.vagasTotais),
            bairro: form.bairro.trim(),
            endereco: form.endereco.trim().replace(/,\s*$/, ''),
            latitude: paraNumero(form.latitude),
            longitude: paraNumero(form.longitude),
            ativa: form.ativa,
        };

        setSalvando(true);
        try {
            if (editando) {
                await atualizarTurma(turma.id, corpo);
                onSalvo(`Turma "${corpo.nomeLocal}" atualizada.`);
            } else {
                await cadastrarTurma(corpo);
                onSalvo(`Turma "${corpo.nomeLocal}" cadastrada.`);
            }
        } catch (err) {
            if (err instanceof ApiError) setErros(errosPorCampo(err.detalhes, CAMPOS));
            setErroApi(err);
        } finally {
            setSalvando(false);
        }
    }

    const lat = paraNumero(form.latitude);
    const lng = paraNumero(form.longitude);
    const temLocal = typeof lat === 'number' && typeof lng === 'number' && !Number.isNaN(lat) && !Number.isNaN(lng);

    function erroDe(campo) {
        return erros[campo] ? (
            <span className="campo-erro" id={`${campo}-erro`}>
                {erros[campo]}
            </span>
        ) : null;
    }

    function propsCampo(campo) {
        return {
            id: `turma-${campo}`,
            'aria-invalid': erros[campo] ? 'true' : undefined,
            'aria-describedby': erros[campo] ? `${campo}-erro` : undefined,
        };
    }

    return (
        <Modal
            titulo={editando ? `Editar turma: ${turma.nomeLocal}` : 'Nova turma'}
            onFechar={onFechar}
            bloqueado={salvando}
            largura="grande"
            rodape={
                <>
                    <button type="button" className="btn-admin btn-secundario" onClick={onFechar} disabled={salvando}>
                        Cancelar
                    </button>
                    <button type="submit" form="form-turma" className="btn-admin btn-primario" disabled={salvando}>
                        {salvando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Cadastrar turma'}
                    </button>
                </>
            }
        >
            <form id="form-turma" className="form-admin-grade" onSubmit={salvar} noValidate>
                <div className={`campo-admin largura-total ${erros.nomeLocal ? 'invalido' : ''}`}>
                    <label htmlFor="turma-nomeLocal">
                        Nome do local *
                        <input
                            {...propsCampo('nomeLocal')}
                            value={form.nomeLocal}
                            maxLength={150}
                            placeholder="Ex.: Escola Municipal Padre Cícero"
                            onChange={(e) => alterar('nomeLocal', e.target.value)}
                        />
                    </label>
                    {erroDe('nomeLocal')}
                </div>

                <div className={`campo-admin ${erros.turno ? 'invalido' : ''}`}>
                    <label htmlFor="turma-turno">
                        Turno *
                        <select {...propsCampo('turno')} value={form.turno} onChange={(e) => alterar('turno', e.target.value)}>
                            <option value="">Selecione</option>
                            {TURNOS.map((t) => (
                                <option key={t.valor} value={t.valor}>
                                    {t.rotulo}
                                </option>
                            ))}
                        </select>
                    </label>
                    {erroDe('turno')}
                </div>

                <div className={`campo-admin ${erros.vagasTotais ? 'invalido' : ''}`}>
                    <label htmlFor="turma-vagasTotais">
                        Total de vagas *
                        <input
                            {...propsCampo('vagasTotais')}
                            type="number"
                            inputMode="numeric"
                            min={Math.max(1, vagasOcupadas)}
                            value={form.vagasTotais}
                            onChange={(e) => alterar('vagasTotais', e.target.value)}
                        />
                    </label>
                    {editando && (
                        <span className="campo-dica">
                            {vagasOcupadas} vaga(s) ocupada(s) hoje. O total não pode ficar abaixo disso.
                        </span>
                    )}
                    {erroDe('vagasTotais')}
                </div>

                <div className="campo-admin largura-total">
                    <label htmlFor="turma-cep">
                        CEP (opcional, para preencher o endereço)
                        <div className="linha-cep">
                            <input
                                id="turma-cep"
                                inputMode="numeric"
                                placeholder="44900-000"
                                value={cep}
                                onChange={(e) => setCep(formatarCep(e.target.value))}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        procurarCep();
                                    }
                                }}
                            />
                            <button
                                type="button"
                                className="btn-admin btn-azul"
                                onClick={procurarCep}
                                disabled={buscandoCep}
                            >
                                <i className="bx bx-search"></i> {buscandoCep ? 'Buscando...' : 'Buscar'}
                            </button>
                        </div>
                    </label>
                    {infoCep && (
                        <span className={infoCep.tipo === 'ok' ? 'campo-dica' : 'campo-erro'} role="status">
                            {infoCep.texto}
                        </span>
                    )}
                </div>

                <div className={`campo-admin ${erros.bairro ? 'invalido' : ''}`}>
                    <label htmlFor="turma-bairro">
                        Bairro *
                        <input
                            {...propsCampo('bairro')}
                            value={form.bairro}
                            maxLength={100}
                            onChange={(e) => alterar('bairro', e.target.value)}
                        />
                    </label>
                    {erroDe('bairro')}
                </div>

                <div className={`campo-admin ${erros.endereco ? 'invalido' : ''}`}>
                    <label htmlFor="turma-endereco">
                        Endereço *
                        <input
                            {...propsCampo('endereco')}
                            value={form.endereco}
                            maxLength={255}
                            placeholder="Rua, número"
                            onChange={(e) => alterar('endereco', e.target.value)}
                        />
                    </label>
                    {erroDe('endereco')}
                </div>

                <div className="campo-admin largura-total">
                    <span className="campo-rotulo">Localização no mapa público</span>
                    <span className="campo-dica">
                        Clique no mapa onde fica a escola (ou arraste o marcador). Sem localização, a turma não aparece no
                        mapa do site.
                    </span>
                    <MapaSeletor
                        latitude={temLocal ? lat : null}
                        longitude={temLocal ? lng : null}
                        onChange={(la, lo) => {
                            setForm((f) => ({ ...f, latitude: String(la), longitude: String(lo) }));
                            setErros((e) => ({ ...e, latitude: undefined, longitude: undefined }));
                        }}
                    />
                    <div className="mapa-seletor-info">
                        <span>
                            {temLocal ? (
                                <>
                                    <i className="bx bxs-map"></i> {lat}, {lng}
                                </>
                            ) : (
                                'Nenhum ponto marcado.'
                            )}
                        </span>
                        {temLocal && (
                            <button
                                type="button"
                                className="btn-admin btn-secundario"
                                onClick={() => setForm((f) => ({ ...f, latitude: '', longitude: '' }))}
                            >
                                Remover localização
                            </button>
                        )}
                    </div>
                </div>

                <div className={`campo-admin ${erros.latitude ? 'invalido' : ''}`}>
                    <label htmlFor="turma-latitude">
                        Latitude
                        <input
                            {...propsCampo('latitude')}
                            inputMode="decimal"
                            value={form.latitude}
                            placeholder="-11.3036"
                            onChange={(e) => alterar('latitude', e.target.value)}
                        />
                    </label>
                    {erroDe('latitude')}
                </div>

                <div className={`campo-admin ${erros.longitude ? 'invalido' : ''}`}>
                    <label htmlFor="turma-longitude">
                        Longitude
                        <input
                            {...propsCampo('longitude')}
                            inputMode="decimal"
                            value={form.longitude}
                            placeholder="-41.8553"
                            onChange={(e) => alterar('longitude', e.target.value)}
                        />
                    </label>
                    {erroDe('longitude')}
                </div>

                <label className="checkbox-admin largura-total" htmlFor="turma-ativa">
                    <input
                        id="turma-ativa"
                        type="checkbox"
                        checked={form.ativa}
                        onChange={(e) => alterar('ativa', e.target.checked)}
                    />
                    Turma ativa (aparece no site e recebe indicações)
                </label>

                <div className="largura-total">
                    <MensagemErro erro={erroApi} />
                </div>
            </form>
        </Modal>
    );
}
