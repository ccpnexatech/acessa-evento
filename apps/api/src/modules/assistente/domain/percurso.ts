/**
 * Busca em profundidade a partir do início: acha ciclos e mede a maior
 * sequência de perguntas até cada nó. Quem não aparece no mapa ninguém alcança. Puro.
 */
import { ErroGrafo } from './tipos.ts';
import type { Grafo } from './tipos.ts';

export function percorrer(inicio: string, nos: Grafo['nos']): Map<string, number> {
  const visitando = new Set<string>();
  const profundidade = new Map<string, number>();
  const visitar = (id: string): number => {
    const conhecida = profundidade.get(id);
    if (conhecida !== undefined) return conhecida;
    if (visitando.has(id)) throw new ErroGrafo(`O grafo tem um ciclo passando por "${id}".`);
    const no = nos[id];
    let perguntas = 0;
    if (no?.tipo === 'pergunta') {
      visitando.add(id);
      perguntas = 1 + Math.max(...no.opcoes.map((opcao) => visitar(opcao.destino)));
      visitando.delete(id);
    }
    profundidade.set(id, perguntas);
    return perguntas;
  };
  visitar(inicio);
  return profundidade;
}
