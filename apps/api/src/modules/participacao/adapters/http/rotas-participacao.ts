/** Rotas de quem participa (feature 12). O certificado é público: quem recebe o papel confere pelo endereço. */
import { parametro, traduzirDominio } from '../../../../shared/http/dominio.ts';
import { rotaDaPessoa, semConteudo } from '../../../../shared/http/rota-da-pessoa.ts';
import type { QuemExige } from '../../../../shared/http/rota-da-pessoa.ts';
import type { Roteador } from '../../../../shared/http/roteador.ts';
import type { Requisicao } from '../../../../shared/http/tipos.ts';
import type { ParticipacaoServico } from '../../application/participacao.ts';
import { paginaDoCertificado } from './pagina-certificado.ts';

const slug = (requisicao: Requisicao): string => parametro(requisicao, 'slug');

export function registrarRotasParticipacao(roteador: Roteador, servico: ParticipacaoServico, identificacao: QuemExige): void {
  const rota = rotaDaPessoa(identificacao);
  roteador
    .registrar('GET', '/salvos', rota(async (pessoaId) => [200, await servico.salvos(pessoaId)]))
    .registrar('PUT', '/eventos/:slug/salvo', rota((pessoaId, requisicao) => semConteudo(servico.salvar(pessoaId, slug(requisicao)))))
    .registrar('DELETE', '/eventos/:slug/salvo', rota((pessoaId, requisicao) => semConteudo(servico.esquecer(pessoaId, slug(requisicao)))))
    .registrar('GET', '/eventos/:slug/eu', rota(async (pessoaId, requisicao) => [200, await servico.relacao(pessoaId, slug(requisicao))]))
    .registrar('PUT', '/eventos/:slug/espera', rota(async (pessoaId, requisicao) => [200, await servico.entrarNaEspera(pessoaId, slug(requisicao))]))
    .registrar('DELETE', '/eventos/:slug/espera', rota((pessoaId, requisicao) => semConteudo(servico.sairDaEspera(pessoaId, slug(requisicao)))))
    .registrar('POST', '/eventos/:slug/denuncias', rota((pessoaId, requisicao) => semConteudo(servico.denunciar(pessoaId, slug(requisicao), requisicao.corpo))))
    .registrar('PUT', '/eventos/:slug/opiniao', rota((pessoaId, requisicao) => semConteudo(servico.opinar(pessoaId, slug(requisicao), requisicao.corpo))))
    .registrar('POST', '/ingressos/:id/desistir', rota(async (pessoaId, requisicao) => [200, await servico.desistir(pessoaId, parametro(requisicao, 'id'))]))
    .registrar('GET', '/avisos', rota(async (pessoaId) => [200, await servico.avisos(pessoaId)]))
    .registrar('POST', '/avisos/lidos', rota((pessoaId, requisicao) => semConteudo(servico.marcarLidos(pessoaId, requisicao.corpo))))
    .registrar('GET', '/c/:id', traduzirDominio(async (requisicao) => ({
      status: 200, cabecalhos: { 'cache-control': 'no-store' }, html: paginaDoCertificado(await servico.certificado(parametro(requisicao, 'id'))),
    })));
}
