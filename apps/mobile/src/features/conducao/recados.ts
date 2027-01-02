/** Os avisos que mais se manda, já começados, e quem pode receber. Regras puras. */
import type { ParaQuem } from './api';
import type { PessoaDoEvento } from './modelo';

export interface ModeloDeRecado { readonly nome: string; readonly titulo: string; readonly exemplo: string; readonly urgente: boolean }

export const MODELOS: readonly ModeloDeRecado[] = [
  { nome: 'Mudou a sala', titulo: 'Mudou a sala', exemplo: 'A abertura mudou para a Sala 4, às 10h', urgente: true },
  { nome: 'Vai atrasar', titulo: 'Vai atrasar um pouco', exemplo: 'A abertura começa às 10h30', urgente: true },
  { nome: 'Já pode entrar', titulo: 'As portas abriram', exemplo: 'Entre pelo portão B, sem degraus', urgente: false },
  { nome: 'Outro', titulo: 'Recado de quem organiza', exemplo: 'Escreva em uma frase', urgente: false },
];

/** Quantas pessoas cada escolha alcança agora. */
export function gruposDoAviso(pessoas: readonly PessoaDoEvento[], confirmados: number): readonly { readonly valor: ParaQuem; readonly nome: string; readonly total: number }[] {
  const entraram = pessoas.filter(({ entrou, devolvido }) => entrou && !devolvido).length;
  return [{ valor: 'todos', nome: 'Todos', total: confirmados }, { valor: 'quem_entrou', nome: 'Quem já entrou', total: entraram }, { valor: 'quem_falta', nome: 'Quem ainda não entrou', total: Math.max(0, confirmados - entraram) }];
}
