/** Rotas do controle de acesso: organização (regras, credenciais, hoje), leitor (pacote, leituras, meia) e participante (minhas credenciais). */
import type { Roteador } from '../../../../shared/http/roteador.ts';
import { parametro } from '../../../../shared/http/dominio.ts';
import { rotaDaPessoa, semConteudo } from '../../../../shared/http/rota-da-pessoa.ts';
import type { Requisicao } from '../../../../shared/http/tipos.ts';
import type { AcessosServico } from '../../application/acessos.ts';
import type { Identificacao } from '../../../programacao/adapters/http/rotas-programacao.ts';

const ORGANIZADOR = '/organizador/eventos/:slug';
const slug = (requisicao: Requisicao): string => parametro(requisicao, 'slug');

export function registrarRotasAcessos(roteador: Roteador, servico: AcessosServico, identificacao: Identificacao): void {
  const rota = rotaDaPessoa(identificacao);
  roteador
    .registrar('GET', `${ORGANIZADOR}/regras-zona`, rota(async (pessoaId, requisicao) => [200, await servico.regras(pessoaId, slug(requisicao))]))
    .registrar('PUT', `${ORGANIZADOR}/zonas/:zonaId/regras`, rota((pessoaId, requisicao) => semConteudo(servico.definirRegras(pessoaId, slug(requisicao), parametro(requisicao, 'zonaId'), requisicao.corpo))))
    .registrar('GET', `${ORGANIZADOR}/credenciais`, rota(async (pessoaId, requisicao) => [200, await servico.credenciais(pessoaId, slug(requisicao))]))
    .registrar('POST', `${ORGANIZADOR}/credenciais`, rota(async (pessoaId, requisicao) => [201, await servico.emitir(pessoaId, slug(requisicao), requisicao.corpo)]))
    .registrar('POST', `${ORGANIZADOR}/credenciais/:id/revogar`, rota((pessoaId, requisicao) => semConteudo(servico.revogar(pessoaId, slug(requisicao), parametro(requisicao, 'id'), requisicao.corpo))))
    .registrar('PUT', `${ORGANIZADOR}/credenciais/:id/excecoes/:zonaId`, rota((pessoaId, requisicao) => semConteudo(servico.definirExcecao(pessoaId, slug(requisicao), parametro(requisicao, 'id'), parametro(requisicao, 'zonaId'), requisicao.corpo))))
    .registrar('DELETE', `${ORGANIZADOR}/credenciais/:id/excecoes/:zonaId`, rota((pessoaId, requisicao) => semConteudo(servico.removerExcecao(pessoaId, slug(requisicao), parametro(requisicao, 'id'), parametro(requisicao, 'zonaId')))))
    .registrar('GET', `${ORGANIZADOR}/hoje`, rota(async (pessoaId, requisicao) => [200, await servico.hoje(pessoaId, slug(requisicao))]))
    .registrar('GET', '/acessos/:slug/pacote', rota(async (pessoaId, requisicao) => [200, await servico.pacote(pessoaId, slug(requisicao))]))
    .registrar('POST', '/acessos/:slug/leituras', rota(async (pessoaId, requisicao) => [200, { resultado: await servico.sincronizar(pessoaId, slug(requisicao), requisicao.corpo) }]))
    .registrar('POST', '/acessos/:slug/meias/:id/conferir', rota((pessoaId, requisicao) => semConteudo(servico.conferirMeia(pessoaId, slug(requisicao), parametro(requisicao, 'id'), requisicao.corpo))))
    .registrar('GET', '/eventos/:slug/avisos', rota(async (pessoaId, requisicao) => [200, await servico.avisos(pessoaId, slug(requisicao))]))
    .registrar('GET', '/credenciais', rota(async (pessoaId) => [200, await servico.minhas(pessoaId)]));
}
