/** Rotas de organização, evento, equipe e convite da área do organizador. */
import type { Roteador } from '../../../../shared/http/roteador.ts';
import { parametro } from '../../../../shared/http/dominio.ts';
import { rotaDaPessoa, semConteudo } from '../../../../shared/http/rota-da-pessoa.ts';
import type { Requisicao } from '../../../../shared/http/tipos.ts';
import type { OrganizacaoServico } from '../../application/organizacao.ts';
import type { Identificacao } from '../../../programacao/adapters/http/rotas-programacao.ts';

const slug = (requisicao: Requisicao): string => parametro(requisicao, 'slug');

export function registrarRotasOrganizacao(roteador: Roteador, servico: OrganizacaoServico, identificacao: Identificacao): void {
  const rota = rotaDaPessoa(identificacao);
  roteador
    .registrar('GET', '/organizador/inicio', rota(async (pessoaId) => [200, await servico.inicio(pessoaId)]))
    .registrar('POST', '/organizador/organizacoes', rota(async (pessoaId, requisicao) => [201, await servico.criarOrganizacao(pessoaId, requisicao.corpo)]))
    .registrar('POST', '/organizador/organizacoes/:organizacaoId/eventos', rota(async (pessoaId, requisicao) => [201, await servico.criarEvento(pessoaId, parametro(requisicao, 'organizacaoId'), requisicao.corpo)]))
    .registrar('POST', '/organizador/organizacoes/:organizacaoId/convites', rota(async (pessoaId, requisicao) => [201, await servico.convidarParaOrganizacao(pessoaId, parametro(requisicao, 'organizacaoId'), requisicao.corpo)]))
    .registrar('GET', '/organizador/eventos/:slug', rota(async (pessoaId, requisicao) => [200, await servico.evento(pessoaId, slug(requisicao))]))
    .registrar('PATCH', '/organizador/eventos/:slug', rota((pessoaId, requisicao) => semConteudo(servico.alterarEvento(pessoaId, slug(requisicao), requisicao.corpo))))
    .registrar('GET', '/organizador/eventos/:slug/equipe', rota(async (pessoaId, requisicao) => [200, await servico.equipe(pessoaId, slug(requisicao))]))
    .registrar('PUT', '/organizador/eventos/:slug/equipe/:pessoaId', rota((pessoaId, requisicao) => semConteudo(servico.definirMembro(pessoaId, slug(requisicao), parametro(requisicao, 'pessoaId'), requisicao.corpo))))
    .registrar('DELETE', '/organizador/eventos/:slug/equipe/:pessoaId', rota((pessoaId, requisicao) => semConteudo(servico.removerMembro(pessoaId, slug(requisicao), parametro(requisicao, 'pessoaId')))))
    .registrar('POST', '/organizador/eventos/:slug/convites', rota(async (pessoaId, requisicao) => [201, await servico.convidarParaEvento(pessoaId, slug(requisicao), requisicao.corpo)]))
    .registrar('DELETE', '/organizador/convites/:id', rota((pessoaId, requisicao) => semConteudo(servico.revogarConvite(pessoaId, parametro(requisicao, 'id')))))
    .registrar('GET', '/convites', rota(async (pessoaId) => [200, { convites: await servico.convites(pessoaId) }]))
    .registrar('POST', '/convites/:id/aceitar', rota((pessoaId, requisicao) => semConteudo(servico.aceitarConvite(pessoaId, parametro(requisicao, 'id')))));
}
