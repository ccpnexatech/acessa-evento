/** Rotas de organização, evento, equipe e convite da área do organizador. */
import type { Roteador } from '../../../../shared/http/roteador.ts';
import { PRIVADO, parametro, traduzirDominio } from '../../../../shared/http/dominio.ts';
import type { Requisicao, Resposta } from '../../../../shared/http/tipos.ts';
import type { OrganizacaoServico } from '../../application/organizacao.ts';
import type { Identificacao } from '../../../programacao/adapters/http/rotas-programacao.ts';

export function registrarRotasOrganizacao(roteador: Roteador, s: OrganizacaoServico, id: Identificacao): void {
  /** Toda rota exige sessão; o manipulador recebe a pessoa e devolve status e corpo. */
  const rota = (m: (pessoaId: string, requisicao: Requisicao) => Promise<[number, unknown?]>) => traduzirDominio(async (requisicao): Promise<Resposta> => {
    const { pessoaId } = await id.exigir(requisicao);
    const [status, corpo] = await m(pessoaId, requisicao);
    return corpo === undefined ? { status } : { status, cabecalhos: PRIVADO, corpo };
  });
  roteador
    .registrar('GET', '/organizador/inicio', rota(async (p) => [200, await s.inicio(p)]))
    .registrar('POST', '/organizador/organizacoes', rota(async (p, requisicao) => [201, await s.criarOrganizacao(p, requisicao.corpo)]))
    .registrar('POST', '/organizador/organizacoes/:organizacaoId/eventos', rota(async (p, requisicao) => [201, await s.criarEvento(p, parametro(requisicao, 'organizacaoId'), requisicao.corpo)]))
    .registrar('POST', '/organizador/organizacoes/:organizacaoId/convites', rota(async (p, requisicao) => [201, await s.convidarParaOrganizacao(p, parametro(requisicao, 'organizacaoId'), requisicao.corpo)]))
    .registrar('GET', '/organizador/eventos/:slug', rota(async (p, requisicao) => [200, await s.evento(p, parametro(requisicao, 'slug'))]))
    .registrar('PATCH', '/organizador/eventos/:slug', rota(async (p, requisicao) => {
      await s.alterarEvento(p, parametro(requisicao, 'slug'), requisicao.corpo);
      return [204];
    }))
    .registrar('GET', '/organizador/eventos/:slug/equipe', rota(async (p, requisicao) => [200, await s.equipe(p, parametro(requisicao, 'slug'))]))
    .registrar('PUT', '/organizador/eventos/:slug/equipe/:pessoaId', rota(async (p, requisicao) => {
      await s.definirMembro(p, parametro(requisicao, 'slug'), parametro(requisicao, 'pessoaId'), requisicao.corpo);
      return [204];
    }))
    .registrar('DELETE', '/organizador/eventos/:slug/equipe/:pessoaId', rota(async (p, requisicao) => {
      await s.removerMembro(p, parametro(requisicao, 'slug'), parametro(requisicao, 'pessoaId'));
      return [204];
    }))
    .registrar('POST', '/organizador/eventos/:slug/convites', rota(async (p, requisicao) => [201, await s.convidarParaEvento(p, parametro(requisicao, 'slug'), requisicao.corpo)]))
    .registrar('DELETE', '/organizador/convites/:id', rota(async (p, requisicao) => {
      await s.revogarConvite(p, parametro(requisicao, 'id'));
      return [204];
    }))
    .registrar('GET', '/convites', rota(async (p) => [200, { convites: await s.convites(p) }]))
    .registrar('POST', '/convites/:id/aceitar', rota(async (p, requisicao) => {
      await s.aceitarConvite(p, parametro(requisicao, 'id'));
      return [204];
    }));
}
