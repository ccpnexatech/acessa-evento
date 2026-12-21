/** Um nó do grafo: pergunta com 2 a 8 opções ou resposta com data de revisão. Puro. */
import { ID, objeto, texto } from './campos.ts';
import { ErroGrafo } from './tipos.ts';
import type { Opcao, Pergunta, Resposta } from './tipos.ts';

const DATA = /^\d{4}-\d{2}-\d{2}$/;

function opcao(pergunta: string, bruta: unknown, posicao: number): Opcao {
  const onde = `Pergunta "${pergunta}", opção ${posicao + 1}`;
  if (!objeto(bruta) || typeof bruta['destino'] !== 'string' || !ID.test(bruta['destino'])) throw new ErroGrafo(`${onde}: destino inválido.`);
  return { rotulo: texto(bruta['rotulo'], onde, 80), destino: bruta['destino'] };
}

export function validarNo(id: string, bruto: unknown): Pergunta | Resposta {
  if (!objeto(bruto)) throw new ErroGrafo(`Nó "${id}" inválido.`);
  if (bruto['tipo'] === 'pergunta') {
    const opcoes = bruto['opcoes'];
    if (!Array.isArray(opcoes) || opcoes.length < 2 || opcoes.length > 8) throw new ErroGrafo(`Pergunta "${id}": use de 2 a 8 opções.`);
    return { tipo: 'pergunta', texto: texto(bruto['texto'], `Pergunta "${id}"`, 200), opcoes: opcoes.map((bruta: unknown, posicao) => opcao(id, bruta, posicao)) };
  }
  if (bruto['tipo'] === 'resposta') {
    const revisada = bruto['revisadaEm'];
    if (typeof revisada !== 'string' || !DATA.test(revisada) || Number.isNaN(Date.parse(revisada))) throw new ErroGrafo(`Resposta "${id}": informe revisadaEm (AAAA-MM-DD).`);
    return { tipo: 'resposta', titulo: texto(bruto['titulo'], `Resposta "${id}"`, 120), texto: texto(bruto['texto'], `Resposta "${id}"`, 2000), revisadaEm: revisada };
  }
  throw new ErroGrafo(`Nó "${id}": tipo deve ser "pergunta" ou "resposta".`);
}
