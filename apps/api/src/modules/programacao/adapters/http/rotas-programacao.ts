/**
 * Rotas da agenda e dos favoritos.
 * A agenda usa ETag: o app manda If-None-Match e recebe 304 sem corpo
 * quando nada mudou, o que deixa a sincronização barata no evento.
 */
import type { Roteador } from '../../../../shared/http/roteador.ts';
import { ErroHttp } from '../../../../shared/http/tipos.ts';
import type { Requisicao, Resposta } from '../../../../shared/http/tipos.ts';
import { ErroProgramacao } from '../../domain/programacao.ts';
import type { ProgramacaoServico } from '../../application/casos-de-uso.ts';

/** Quem é a pessoa da requisição; injetado pela raiz de composição. */
export interface Identificacao {
  exigir(requisicao: Requisicao): Promise<{ pessoaId: string }>;
  opcional(requisicao: Requisicao): Promise<{ pessoaId: string } | null>;
}

function traduzir(manipular: (requisicao: Requisicao) => Promise<Resposta>) {
  return async (requisicao: Requisicao): Promise<Resposta> => {
    try {
      return await manipular(requisicao);
    } catch (erro) {
      if (erro instanceof ErroProgramacao) throw new ErroHttp(404, erro.codigo, erro.message);
      throw erro;
    }
  };
}

const parametro = (requisicao: Requisicao, nome: string): string => requisicao.parametros[nome] ?? '';
const etag = (versao: string): string => `"${versao}"`;

export function registrarRotasProgramacao(roteador: Roteador, servico: ProgramacaoServico, id: Identificacao): void {
  roteador
    .registrar('GET', '/eventos/:slug/agenda', traduzir(async (requisicao) => {
      const pessoa = await id.opcional(requisicao);
      const conhecida = /^"([0-9a-f]{32})"$/.exec(requisicao.cabecalhos['if-none-match'] ?? '')?.[1] ?? null;
      const agenda = await servico.agenda(parametro(requisicao, 'slug'), pessoa?.pessoaId ?? null, conhecida);
      // Rascunho visto por quem organiza não pode ir para cache compartilhado.
      const cabecalhos = { etag: etag(agenda.versao), 'cache-control': pessoa ? 'private, no-cache' : 'public, no-cache' };
      if (!agenda.modificada) return { status: 304, cabecalhos };
      return { status: 200, cabecalhos, corpo: { evento: agenda.evento, atividades: agenda.atividades, versao: agenda.versao } };
    }))
    .registrar('GET', '/eventos/:slug/favoritos', traduzir(async (requisicao) => {
      const { pessoaId } = await id.exigir(requisicao);
      return { status: 200, corpo: { atividades: await servico.favoritos(parametro(requisicao, 'slug'), pessoaId) } };
    }))
    .registrar('PUT', '/favoritos/:atividadeId', traduzir(async (requisicao) => {
      const { pessoaId } = await id.exigir(requisicao);
      await servico.favoritar(pessoaId, parametro(requisicao, 'atividadeId'));
      return { status: 204 };
    }))
    .registrar('DELETE', '/favoritos/:atividadeId', traduzir(async (requisicao) => {
      const { pessoaId } = await id.exigir(requisicao);
      await servico.desfavoritar(pessoaId, parametro(requisicao, 'atividadeId'));
      return { status: 204 };
    }));
}
