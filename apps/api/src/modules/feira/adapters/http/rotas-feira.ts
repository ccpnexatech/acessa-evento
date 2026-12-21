/** Rotas da feira (organização), do portal do expositor, dos contratos e da lista pública de expositores. */
import type { Roteador } from '../../../../shared/http/roteador.ts';
import { parametro, traduzirDominio } from '../../../../shared/http/dominio.ts';
import { rotaDaPessoa, semConteudo } from '../../../../shared/http/rota-da-pessoa.ts';
import type { Requisicao } from '../../../../shared/http/tipos.ts';
import type { FeiraServico } from '../../application/feira.ts';
import type { Identificacao } from '../../../programacao/adapters/http/rotas-programacao.ts';

const ORGANIZADOR = '/organizador/eventos/:slug';
const slug = (requisicao: Requisicao): string => parametro(requisicao, 'slug');

export function registrarRotasFeira(roteador: Roteador, servico: FeiraServico, identificacao: Identificacao): void {
  const rota = rotaDaPessoa(identificacao);
  roteador
    // Organização
    .registrar('GET', `${ORGANIZADOR}/feira`, rota(async (pessoaId, requisicao) => [200, await servico.feira(pessoaId, slug(requisicao))]))
    .registrar('POST', `${ORGANIZADOR}/montagens/:parceiroEventoId/analisar`, rota((pessoaId, requisicao) => semConteudo(servico.analisarMontagem(pessoaId, slug(requisicao), parametro(requisicao, 'parceiroEventoId'), requisicao.corpo))))
    .registrar('PATCH', `${ORGANIZADOR}/pedidos-servico/:id`, rota((pessoaId, requisicao) => semConteudo(servico.situacaoDoPedido(pessoaId, slug(requisicao), parametro(requisicao, 'id'), requisicao.corpo))))
    .registrar('GET', `${ORGANIZADOR}/contratos`, rota(async (pessoaId, requisicao) => [200, await servico.contratos(pessoaId, slug(requisicao))]))
    .registrar('POST', `${ORGANIZADOR}/contratos`, rota(async (pessoaId, requisicao) => [201, await servico.criarContrato(pessoaId, slug(requisicao), requisicao.corpo)]))
    .registrar('PATCH', `${ORGANIZADOR}/contratos/:id`, rota((pessoaId, requisicao) => semConteudo(servico.alterarContrato(pessoaId, slug(requisicao), parametro(requisicao, 'id'), requisicao.corpo))))
    .registrar('POST', '/organizador/contratos/:id/enviar', rota((pessoaId, requisicao) => semConteudo(servico.enviarContrato(pessoaId, parametro(requisicao, 'id')))))
    .registrar('POST', '/organizador/contratos/:id/cancelar', rota((pessoaId, requisicao) => semConteudo(servico.cancelarContrato(pessoaId, parametro(requisicao, 'id')))))
    .registrar('POST', '/organizador/contratos/:id/registrar-assinatura', rota((pessoaId, requisicao) => semConteudo(servico.assinarContrato(pessoaId, parametro(requisicao, 'id'), requisicao.corpo, true))))
    // Portal do parceiro (a organização também usa, em nome do parceiro)
    .registrar('GET', '/portal', rota(async (pessoaId) => [200, { participacoes: await servico.portal(pessoaId) }]))
    .registrar('GET', '/portal/:id', rota(async (pessoaId, requisicao) => [200, await servico.participacao(pessoaId, parametro(requisicao, 'id'))]))
    .registrar('PUT', '/portal/:id/estandes/:estandeId', rota((pessoaId, requisicao) => semConteudo(servico.reservar(pessoaId, parametro(requisicao, 'id'), parametro(requisicao, 'estandeId')))))
    .registrar('DELETE', '/portal/:id/estandes/:estandeId', rota((pessoaId, requisicao) => semConteudo(servico.liberar(pessoaId, parametro(requisicao, 'id'), parametro(requisicao, 'estandeId')))))
    .registrar('PUT', '/portal/:id/perfil', rota((pessoaId, requisicao) => semConteudo(servico.salvarPerfil(pessoaId, parametro(requisicao, 'id'), requisicao.corpo))))
    .registrar('PUT', '/portal/:id/servicos/:servicoId', rota(async (pessoaId, requisicao) => [200, await servico.pedirServico(pessoaId, parametro(requisicao, 'id'), parametro(requisicao, 'servicoId'), requisicao.corpo)]))
    .registrar('DELETE', '/portal/:id/servicos/:servicoId', rota((pessoaId, requisicao) => semConteudo(servico.cancelarPedido(pessoaId, parametro(requisicao, 'id'), parametro(requisicao, 'servicoId')))))
    .registrar('PUT', '/portal/:id/montagem', rota(async (pessoaId, requisicao) => [200, await servico.salvarMontagem(pessoaId, parametro(requisicao, 'id'), requisicao.corpo)]))
    .registrar('POST', '/portal/:id/convites', rota(async (pessoaId, requisicao) => [201, await servico.convidar(pessoaId, parametro(requisicao, 'id'), requisicao.corpo)]))
    .registrar('POST', '/portal/:id/credenciais', rota(async (pessoaId, requisicao) => [201, await servico.emitirCredencial(pessoaId, parametro(requisicao, 'id'), requisicao.corpo)]))
    // Contratos de quem é contratado
    .registrar('GET', '/contratos', rota(async (pessoaId) => [200, await servico.meusContratos(pessoaId)]))
    .registrar('POST', '/contratos/:id/assinar', rota((pessoaId, requisicao) => semConteudo(servico.assinarContrato(pessoaId, parametro(requisicao, 'id'), requisicao.corpo, false))))
    // Público: lista de expositores e mapa da feira
    .registrar('GET', '/eventos/:slug/expositores', traduzirDominio(async (requisicao) => {
      const pessoa = await identificacao.opcional(requisicao);
      return {
        status: 200,
        cabecalhos: { 'cache-control': pessoa ? 'private, no-cache' : 'public, max-age=60' },
        corpo: await servico.expositores(pessoa?.pessoaId ?? null, slug(requisicao)),
      };
    }));
}
