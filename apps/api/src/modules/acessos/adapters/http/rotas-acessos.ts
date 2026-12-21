/** Rotas do controle de acesso: organização (regras, credenciais, hoje), leitor (pacote, leituras, meia) e participante (minhas credenciais). */
import type { Roteador } from '../../../../shared/http/roteador.ts';
import { PRIVADO, parametro, traduzirDominio } from '../../../../shared/http/dominio.ts';
import type { Requisicao, Resposta } from '../../../../shared/http/tipos.ts';
import type { AcessosServico } from '../../application/acessos.ts';
import type { Identificacao } from '../../../programacao/adapters/http/rotas-programacao.ts';

export function registrarRotasAcessos(roteador: Roteador, s: AcessosServico, id: Identificacao): void {
  const rota = (m: (pessoaId: string, requisicao: Requisicao) => Promise<[number, unknown?]>) => traduzirDominio(async (requisicao): Promise<Resposta> => {
    const { pessoaId } = await id.exigir(requisicao);
    const [status, corpo] = await m(pessoaId, requisicao);
    return corpo === undefined ? { status } : { status, cabecalhos: PRIVADO, corpo };
  });
  const sem = (trabalho: Promise<void>): Promise<[number]> => trabalho.then(() => [204]);
  const EV = '/organizador/eventos/:slug';
  roteador
    .registrar('GET', `${EV}/regras-zona`, rota(async (p, requisicao) => [200, await s.regras(p, parametro(requisicao, 'slug'))]))
    .registrar('PUT', `${EV}/zonas/:zonaId/regras`, rota((p, requisicao) => sem(s.definirRegras(p, parametro(requisicao, 'slug'), parametro(requisicao, 'zonaId'), requisicao.corpo))))
    .registrar('GET', `${EV}/credenciais`, rota(async (p, requisicao) => [200, await s.credenciais(p, parametro(requisicao, 'slug'))]))
    .registrar('POST', `${EV}/credenciais`, rota(async (p, requisicao) => [201, await s.emitir(p, parametro(requisicao, 'slug'), requisicao.corpo)]))
    .registrar('POST', `${EV}/credenciais/:id/revogar`, rota((p, requisicao) => sem(s.revogar(p, parametro(requisicao, 'slug'), parametro(requisicao, 'id'), requisicao.corpo))))
    .registrar('PUT', `${EV}/credenciais/:id/excecoes/:zonaId`, rota((p, requisicao) => sem(s.definirExcecao(p, parametro(requisicao, 'slug'), parametro(requisicao, 'id'), parametro(requisicao, 'zonaId'), requisicao.corpo))))
    .registrar('DELETE', `${EV}/credenciais/:id/excecoes/:zonaId`, rota((p, requisicao) => sem(s.removerExcecao(p, parametro(requisicao, 'slug'), parametro(requisicao, 'id'), parametro(requisicao, 'zonaId')))))
    .registrar('GET', `${EV}/hoje`, rota(async (p, requisicao) => [200, await s.hoje(p, parametro(requisicao, 'slug'))]))
    .registrar('GET', '/acessos/:slug/pacote', rota(async (p, requisicao) => [200, await s.pacote(p, parametro(requisicao, 'slug'))]))
    .registrar('POST', '/acessos/:slug/leituras', rota(async (p, requisicao) => [200, { resultado: await s.sincronizar(p, parametro(requisicao, 'slug'), requisicao.corpo) }]))
    .registrar('POST', '/acessos/:slug/meias/:id/conferir', rota((p, requisicao) => sem(s.conferirMeia(p, parametro(requisicao, 'slug'), parametro(requisicao, 'id'), requisicao.corpo))))
    .registrar('GET', '/eventos/:slug/avisos', rota(async (p, requisicao) => [200, await s.avisos(p, parametro(requisicao, 'slug'))]))
    .registrar('GET', '/credenciais', rota(async (p) => [200, await s.minhas(p)]));
}
