import { request } from './api';

/** GET /api/enderecos/cep/{cep} -> { cep, logradouro, bairro, localidade, uf }. 404 se não existir, 503 se o ViaCEP cair. */
export function buscarCep(cep) {
    return request(`/api/enderecos/cep/${cep}`);
}
