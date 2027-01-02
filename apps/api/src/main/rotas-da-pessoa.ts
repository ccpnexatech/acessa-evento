/** Rotas de quem vai ao evento: programação, inscrição, credenciamento e assistente. Cada uma só sobe com a porta ligada. */
import type { Roteador } from '../shared/http/roteador.ts';
import { registrarRotasAssistente } from '../modules/assistente/adapters/http/rotas-assistente.ts';
import { AssistenteServico } from '../modules/assistente/application/casos-de-uso.ts';
import { registrarRotasChamados } from '../modules/chamados/adapters/http/rotas-chamados.ts';
import { ChamadosServico } from '../modules/chamados/application/chamados.ts';
import { registrarRotasCredenciamento } from '../modules/credenciamento/adapters/http/rotas-credenciamento.ts';
import { CredenciamentoServico } from '../modules/credenciamento/application/casos-de-uso.ts';
import { registrarRotasInscricao } from '../modules/inscricao/adapters/http/rotas-inscricao.ts';
import { InscricaoServico } from '../modules/inscricao/application/casos-de-uso.ts';
import { registrarRotasParticipacao } from '../modules/participacao/adapters/http/rotas-participacao.ts';
import { ParticipacaoServico } from '../modules/participacao/application/participacao.ts';
import { registrarRotasProgramacao } from '../modules/programacao/adapters/http/rotas-programacao.ts';
import type { Identificacao } from '../modules/programacao/adapters/http/rotas-programacao.ts';
import { ProgramacaoServico } from '../modules/programacao/application/casos-de-uso.ts';
import type { Dependencias } from './dependencias.ts';

export function registrarRotasDaPessoa(roteador: Roteador, dependencias: Dependencias, quem: Identificacao): void {
  const { programacao, inscricao, credenciamento, assistente, participacao, chamados } = dependencias;
  if (programacao) registrarRotasProgramacao(roteador, new ProgramacaoServico(programacao), quem);
  if (inscricao) registrarRotasInscricao(roteador, new InscricaoServico(inscricao), quem);
  if (participacao) registrarRotasParticipacao(roteador, new ParticipacaoServico(participacao), quem);
  if (chamados) registrarRotasChamados(roteador, new ChamadosServico(chamados), quem);
  if (credenciamento) registrarRotasCredenciamento(roteador, new CredenciamentoServico(credenciamento), quem);
  if (assistente) registrarRotasAssistente(roteador, new AssistenteServico(assistente), quem);
}
