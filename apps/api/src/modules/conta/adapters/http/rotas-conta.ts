/**
 * Rotas HTTP do acesso e da conta. Traduz a requisição para os casos de uso
 * e os ErroConta para status HTTP estáveis. Nenhuma regra de negócio aqui.
 */
import type { Roteador } from '../../../../shared/http/roteador.ts';
import { ConcluirPrimeiroAcesso, ExcluirConta, ExportarConta, ObterConta } from '../../application/conta.ts';
import type { DependenciasConta } from '../../application/portas.ts';
import { registrarRotasAcesso } from './rotas-acesso.ts';
import { sessaoDaRequisicao } from './sessao.ts';
import { campos, traduzir } from './traducao.ts';

export function registrarRotasConta(roteador: Roteador, dependencias: DependenciasConta): void {
  const sessaoDe = sessaoDaRequisicao(dependencias);
  const obter = new ObterConta(dependencias);
  const concluir = new ConcluirPrimeiroAcesso(dependencias);
  const exportar = new ExportarConta(dependencias);
  const excluir = new ExcluirConta(dependencias);

  registrarRotasAcesso(roteador, dependencias, sessaoDe);
  roteador
    .registrar('GET', '/conta', traduzir(async (requisicao) => ({ status: 200, corpo: await obter.executar(await sessaoDe(requisicao)) })))
    .registrar('PUT', '/conta/primeiro-acesso', traduzir(async (requisicao) => {
      const corpo = campos(requisicao.corpo);
      const pedido = { nomeCracha: corpo['nomeCracha'], aceitaTermos: corpo['aceitaTermos'], versaoTermos: corpo['versaoTermos'] };
      return { status: 200, corpo: await concluir.executar(await sessaoDe(requisicao), pedido) };
    }))
    .registrar('GET', '/conta/exportacao', traduzir(async (requisicao) => ({
      status: 200,
      corpo: await exportar.executar(await sessaoDe(requisicao)),
      cabecalhos: { 'content-disposition': 'attachment; filename="meus-dados-acessa-evento.json"' },
    })))
    .registrar('DELETE', '/conta', traduzir(async (requisicao) => {
      await excluir.executar(await sessaoDe(requisicao));
      return { status: 204 };
    }));
}
