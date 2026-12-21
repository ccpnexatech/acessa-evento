/**
 * Rotas dos cadastros simples do organizador. Cada cadastro do catálogo ganha
 * as mesmas quatro rotas, sob o evento (pelo slug) ou sob a organização (pelo id).
 */
import type { Roteador } from '../../../../shared/http/roteador.ts';
import { PRIVADO, parametro, traduzirDominio } from '../../../../shared/http/dominio.ts';
import type { CadastrosServico } from '../../application/cadastros.ts';
import { NOMES_CADASTRO, cadastro } from '../../domain/catalogo.ts';
import type { Identificacao } from '../../../programacao/adapters/http/rotas-programacao.ts';

export function registrarRotasCadastros(roteador: Roteador, servico: CadastrosServico, id: Identificacao): void {
  for (const nome of NOMES_CADASTRO) {
    const { escopo, sem = [] } = cadastro(nome);
    const chave = escopo === 'evento' ? 'slug' : 'organizacaoId';
    const base = escopo === 'evento' ? `/organizador/eventos/:slug/${nome}` : `/organizador/organizacoes/:organizacaoId/${nome}`;
    roteador
      .registrar('GET', base, traduzirDominio(async (requisicao) => {
        const { pessoaId } = await id.exigir(requisicao);
        return { status: 200, cabecalhos: PRIVADO, corpo: { itens: await servico.listar(pessoaId, nome, parametro(requisicao, chave)) } };
      }))
      .registrar('POST', base, traduzirDominio(async (requisicao) => {
        const { pessoaId } = await id.exigir(requisicao);
        return { status: 201, cabecalhos: PRIVADO, corpo: await servico.criar(pessoaId, nome, parametro(requisicao, chave), requisicao.corpo) };
      }));
    if (!sem.includes('alterar')) {
      roteador.registrar('PATCH', `${base}/:id`, traduzirDominio(async (requisicao) => {
        const { pessoaId } = await id.exigir(requisicao);
        return { status: 200, cabecalhos: PRIVADO, corpo: await servico.alterar(pessoaId, nome, parametro(requisicao, chave), parametro(requisicao, 'id'), requisicao.corpo) };
      }));
    }
    if (!sem.includes('apagar')) {
      roteador.registrar('DELETE', `${base}/:id`, traduzirDominio(async (requisicao) => {
        const { pessoaId } = await id.exigir(requisicao);
        await servico.apagar(pessoaId, nome, parametro(requisicao, chave), parametro(requisicao, 'id'));
        return { status: 204 };
      }));
    }
  }
}
