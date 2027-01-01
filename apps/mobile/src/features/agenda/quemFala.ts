/** Nomes e recursos escritos como se fala: "Bruno e Carla", "Libras, legenda e audiodescrição". */
import type { Atividade, Recurso } from './modelo';

export const juntar = (partes: readonly string[]): string => (partes.length < 2 ? partes[0] ?? '' : `${partes.slice(0, -1).join(', ')} e ${partes.at(-1)}`);

/** Uma pessoa só aparece com o nome inteiro; duas ou três, pelo primeiro nome; mais que isso, resume. */
export function nomesCurtos(nomes: readonly string[]): readonly string[] {
  if (nomes.length < 2) return nomes;
  const primeiros = nomes.map((nome) => nome.split(' ')[0] ?? nome);
  return nomes.length > 3 ? [...primeiros.slice(0, 2), `mais ${nomes.length - 2}`] : primeiros;
}

const NOME: Readonly<Record<Recurso, string>> = { libras: 'Libras', legenda: 'legenda', audiodescricao: 'audiodescrição' };

export function recursosFalados(recursos: readonly Recurso[]): string {
  const texto = juntar(recursos.map((recurso) => NOME[recurso]));
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export interface PessoaDaAgenda { readonly nome: string; readonly cargo: string | null; readonly atividade: Atividade }

/** Cada pessoa uma vez, com a primeira atividade dela. */
export function pessoasDaAgenda(atividades: readonly Atividade[]): readonly PessoaDaAgenda[] {
  const pessoas = new Map<string, PessoaDaAgenda>();
  for (const atividade of atividades) for (const { nome, cargo } of atividade.palestrantes) if (!pessoas.has(nome)) pessoas.set(nome, { nome, cargo, atividade });
  return [...pessoas.values()].sort((uma, outra) => uma.nome.localeCompare(outra.nome, 'pt-BR'));
}
