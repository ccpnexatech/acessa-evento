/** Rotas dos chamados (feature 15): de um lado quem precisa de ajuda no evento, do outro a equipe da portaria. */
import { parametro } from '../../../../shared/http/dominio.ts';
import { rotaDaPessoa, semConteudo } from '../../../../shared/http/rota-da-pessoa.ts';
import type { QuemExige } from '../../../../shared/http/rota-da-pessoa.ts';
import type { Roteador } from '../../../../shared/http/roteador.ts';
import type { Requisicao } from '../../../../shared/http/tipos.ts';
import type { ChamadosServico } from '../../application/chamados.ts';

const slug = (requisicao: Requisicao): string => parametro(requisicao, 'slug');
const id = (requisicao: Requisicao): string => parametro(requisicao, 'id');

export function registrarRotasChamados(roteador: Roteador, servico: ChamadosServico, identificacao: QuemExige): void {
  const rota = rotaDaPessoa(identificacao);
  roteador
    .registrar('GET', '/eventos/:slug/chamado', rota(async (pessoaId, requisicao) => [200, await servico.meu(pessoaId, slug(requisicao))]))
    .registrar('PUT', '/eventos/:slug/chamado', rota(async (pessoaId, requisicao) => [200, await servico.chamar(pessoaId, slug(requisicao), requisicao.corpo)]))
    .registrar('DELETE', '/eventos/:slug/chamado', rota((pessoaId, requisicao) => semConteudo(servico.encerrar(pessoaId, slug(requisicao)))))
    .registrar('POST', '/eventos/:slug/chamado/mensagens', rota(async (pessoaId, requisicao) => [200, await servico.escrever(pessoaId, slug(requisicao), requisicao.corpo)]))
    .registrar('GET', '/eventos/:slug/chamados', rota(async (pessoaId, requisicao) => [200, await servico.doEvento(pessoaId, slug(requisicao))]))
    .registrar('PATCH', '/chamados/:id', rota((pessoaId, requisicao) => semConteudo(servico.atender(pessoaId, id(requisicao), requisicao.corpo))))
    .registrar('GET', '/chamados/:id/mensagens', rota(async (pessoaId, requisicao) => [200, await servico.mensagens(pessoaId, id(requisicao))]))
    .registrar('POST', '/chamados/:id/mensagens', rota(async (pessoaId, requisicao) => [200, await servico.responder(pessoaId, id(requisicao), requisicao.corpo)]));
}
