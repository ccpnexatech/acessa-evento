/** Rotas da feira (organização), do portal do expositor, dos contratos e da lista pública de expositores. */
import type { Roteador } from '../../../../shared/http/roteador.ts';
import { PRIVADO, parametro, traduzirDominio } from '../../../../shared/http/dominio.ts';
import type { Requisicao, Resposta } from '../../../../shared/http/tipos.ts';
import type { FeiraServico } from '../../application/feira.ts';
import type { Identificacao } from '../../../programacao/adapters/http/rotas-programacao.ts';

export function registrarRotasFeira(roteador: Roteador, s: FeiraServico, id: Identificacao): void {
  const rota = (m: (pessoaId: string, requisicao: Requisicao) => Promise<[number, unknown?]>) => traduzirDominio(async (requisicao): Promise<Resposta> => {
    const { pessoaId } = await id.exigir(requisicao);
    const [status, corpo] = await m(pessoaId, requisicao);
    return corpo === undefined ? { status } : { status, cabecalhos: PRIVADO, corpo };
  });
  const sem = (trabalho: Promise<unknown>): Promise<[number]> => trabalho.then(() => [204]);
  const p = parametro;
  const EV = '/organizador/eventos/:slug';
  roteador
    // Organização
    .registrar('GET', `${EV}/feira`, rota(async (q, requisicao) => [200, await s.feira(q, p(requisicao, 'slug'))]))
    .registrar('POST', `${EV}/montagens/:parceiroEventoId/analisar`, rota((q, requisicao) => sem(s.analisarMontagem(q, p(requisicao, 'slug'), p(requisicao, 'parceiroEventoId'), requisicao.corpo))))
    .registrar('PATCH', `${EV}/pedidos-servico/:id`, rota((q, requisicao) => sem(s.situacaoDoPedido(q, p(requisicao, 'slug'), p(requisicao, 'id'), requisicao.corpo))))
    .registrar('GET', `${EV}/contratos`, rota(async (q, requisicao) => [200, await s.contratos(q, p(requisicao, 'slug'))]))
    .registrar('POST', `${EV}/contratos`, rota(async (q, requisicao) => [201, await s.criarContrato(q, p(requisicao, 'slug'), requisicao.corpo)]))
    .registrar('PATCH', `${EV}/contratos/:id`, rota((q, requisicao) => sem(s.alterarContrato(q, p(requisicao, 'slug'), p(requisicao, 'id'), requisicao.corpo))))
    .registrar('POST', '/organizador/contratos/:id/enviar', rota((q, requisicao) => sem(s.enviarContrato(q, p(requisicao, 'id')))))
    .registrar('POST', '/organizador/contratos/:id/cancelar', rota((q, requisicao) => sem(s.cancelarContrato(q, p(requisicao, 'id')))))
    .registrar('POST', '/organizador/contratos/:id/registrar-assinatura', rota((q, requisicao) => sem(s.assinarContrato(q, p(requisicao, 'id'), requisicao.corpo, true))))
    // Portal do parceiro (a organização também usa, em nome do parceiro)
    .registrar('GET', '/portal', rota(async (q) => [200, { participacoes: await s.portal(q) }]))
    .registrar('GET', '/portal/:id', rota(async (q, requisicao) => [200, await s.participacao(q, p(requisicao, 'id'))]))
    .registrar('PUT', '/portal/:id/estandes/:estandeId', rota((q, requisicao) => sem(s.reservar(q, p(requisicao, 'id'), p(requisicao, 'estandeId')))))
    .registrar('DELETE', '/portal/:id/estandes/:estandeId', rota((q, requisicao) => sem(s.liberar(q, p(requisicao, 'id'), p(requisicao, 'estandeId')))))
    .registrar('PUT', '/portal/:id/perfil', rota((q, requisicao) => sem(s.salvarPerfil(q, p(requisicao, 'id'), requisicao.corpo))))
    .registrar('PUT', '/portal/:id/servicos/:servicoId', rota(async (q, requisicao) => [200, await s.pedirServico(q, p(requisicao, 'id'), p(requisicao, 'servicoId'), requisicao.corpo)]))
    .registrar('DELETE', '/portal/:id/servicos/:servicoId', rota((q, requisicao) => sem(s.cancelarPedido(q, p(requisicao, 'id'), p(requisicao, 'servicoId')))))
    .registrar('PUT', '/portal/:id/montagem', rota(async (q, requisicao) => [200, await s.salvarMontagem(q, p(requisicao, 'id'), requisicao.corpo)]))
    .registrar('POST', '/portal/:id/convites', rota(async (q, requisicao) => [201, await s.convidar(q, p(requisicao, 'id'), requisicao.corpo)]))
    .registrar('POST', '/portal/:id/credenciais', rota(async (q, requisicao) => [201, await s.emitirCredencial(q, p(requisicao, 'id'), requisicao.corpo)]))
    // Contratos de quem é contratado
    .registrar('GET', '/contratos', rota(async (q) => [200, await s.meusContratos(q)]))
    .registrar('POST', '/contratos/:id/assinar', rota((q, requisicao) => sem(s.assinarContrato(q, p(requisicao, 'id'), requisicao.corpo, false))))
    // Público: lista de expositores e mapa da feira
    .registrar('GET', '/eventos/:slug/expositores', traduzirDominio(async (requisicao) => {
      const pessoa = await id.opcional(requisicao);
      return {
        status: 200,
        cabecalhos: { 'cache-control': pessoa ? 'private, no-cache' : 'public, max-age=60' },
        corpo: await s.expositores(pessoa?.pessoaId ?? null, p(requisicao, 'slug')),
      };
    }));
}
