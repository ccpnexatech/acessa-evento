/**
 * Grafo do assistente guiado (ADR 0008 e 0023). Puro.
 *
 * Cada nó é uma pergunta (2 a 8 opções, cada uma levando a outro nó) ou uma
 * resposta revisada pela organização, com data. Sem ciclos e com no máximo
 * 6 perguntas seguidas: ninguém fica rodando em círculo.
 */
import { ID, objeto } from './campos.ts';
import { validarNo } from './no.ts';
import { percorrer } from './percurso.ts';
import { ErroGrafo } from './tipos.ts';
import type { Grafo, Pergunta, Resposta } from './tipos.ts';

export { validarCanais } from './canais.ts';
export { ErroGrafo } from './tipos.ts';
export type { Assistente, Canal, Grafo, Opcao, Pergunta, Resposta } from './tipos.ts';

export const MAXIMO_NOS = 300;
export const MAXIMO_PERGUNTAS_SEGUIDAS = 6;

/** Valida e normaliza. Exige que todo nó seja alcançável a partir do início. */
export function validarGrafo(bruto: unknown): Grafo {
  if (!objeto(bruto) || !objeto(bruto['nos'])) throw new ErroGrafo('Envie o grafo com "inicio" e "nos".');
  const entradas = Object.entries(bruto['nos']);
  if (entradas.length === 0 || entradas.length > MAXIMO_NOS) throw new ErroGrafo(`O grafo precisa ter de 1 a ${MAXIMO_NOS} nós.`);
  const nos: Record<string, Pergunta | Resposta> = {};
  for (const [id, valor] of entradas) {
    if (!ID.test(id)) throw new ErroGrafo(`Id "${id}" inválido: use letras minúsculas, números e hífen.`);
    nos[id] = validarNo(id, valor);
  }
  const inicio = bruto['inicio'];
  if (typeof inicio !== 'string' || !nos[inicio]) throw new ErroGrafo('O início precisa apontar para um nó existente.');
  if (nos[inicio]?.tipo !== 'pergunta') throw new ErroGrafo('O início precisa ser uma pergunta.');
  for (const [id, no] of Object.entries(nos)) {
    if (no.tipo !== 'pergunta') continue;
    for (const opcao of no.opcoes) if (!nos[opcao.destino]) throw new ErroGrafo(`Pergunta "${id}": a opção "${opcao.rotulo}" leva a "${opcao.destino}", que não existe.`);
  }
  const profundidade = percorrer(inicio, nos);
  if ((profundidade.get(inicio) ?? 0) > MAXIMO_PERGUNTAS_SEGUIDAS) throw new ErroGrafo(`Há caminhos com mais de ${MAXIMO_PERGUNTAS_SEGUIDAS} perguntas seguidas.`);
  const soltos = Object.keys(nos).filter((id) => !profundidade.has(id));
  if (soltos.length) throw new ErroGrafo(`Nós que ninguém alcança: ${soltos.join(', ')}.`);
  return { inicio, nos };
}

export function eResposta(grafo: Grafo, id: string): boolean {
  return grafo.nos[id]?.tipo === 'resposta';
}
