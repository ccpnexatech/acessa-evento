/** Rotas de quem conduz o evento (feature 13). */
import { parametro } from '../../../../shared/http/dominio.ts';
import { rotaDaPessoa } from '../../../../shared/http/rota-da-pessoa.ts';
import type { QuemExige } from '../../../../shared/http/rota-da-pessoa.ts';
import type { Roteador } from '../../../../shared/http/roteador.ts';
import type { Requisicao } from '../../../../shared/http/tipos.ts';
import type { ConducaoServico } from '../../application/conducao.ts';

const slug = (requisicao: Requisicao): string => parametro(requisicao, 'slug');
const EVENTO = '/organizador/eventos/:slug';

export function registrarRotasConducao(roteador: Roteador, servico: ConducaoServico, identificacao: QuemExige): void {
  const rota = rotaDaPessoa(identificacao);
  roteador
    .registrar('POST', `${EVENTO}/abrir`, rota(async (pessoaId, requisicao) => [200, await servico.abrir(pessoaId, slug(requisicao))]))
    .registrar('POST', `${EVENTO}/adiar`, rota(async (pessoaId, requisicao) => [200, await servico.adiar(pessoaId, slug(requisicao), requisicao.corpo)]))
    .registrar('POST', `${EVENTO}/cancelar`, rota(async (pessoaId, requisicao) => [200, await servico.cancelar(pessoaId, slug(requisicao), requisicao.corpo)]))
    .registrar('GET', `${EVENTO}/pessoas`, rota(async (pessoaId, requisicao) => [200, await servico.pessoas(pessoaId, slug(requisicao), requisicao.consulta.get('q'))]))
    .registrar('POST', `${EVENTO}/pessoas/:id/reenviar`, rota(async (pessoaId, requisicao) => [200, await servico.reenviar(pessoaId, slug(requisicao), parametro(requisicao, 'id'))]))
    .registrar('POST', '/organizador/ingressos/:id/devolver', rota(async (pessoaId, requisicao) => [200, await servico.devolver(pessoaId, parametro(requisicao, 'id'))]))
    .registrar('GET', `${EVENTO}/semana`, rota(async (pessoaId, requisicao) => [200, await servico.semana(pessoaId, slug(requisicao))]));
}
