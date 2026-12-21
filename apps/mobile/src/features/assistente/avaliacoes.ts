/**
 * Avaliações do assistente ("ajudou?") feitas sem internet: ficam numa fila
 * no cofre e sobem depois. Não têm dado pessoal.
 */
import type { Requisitor } from '../../shared/api/cliente';
import { ErroApi } from '../../shared/api/cliente';
import { lerJson } from '../../shared/armazenamento/cofre';
import type { Cofre } from '../../shared/armazenamento/cofre';

export interface Avaliacao { readonly versao: number; readonly respostaId: string; readonly util: boolean }

const chaveDaFila = (slug: string): string => `assistente-${slug}-avaliacoes`;

export async function guardarAvaliacao(cofre: Cofre, slug: string, avaliacao: Avaliacao): Promise<void> {
  const fila = [...((await lerJson<Avaliacao[]>(cofre, chaveDaFila(slug))) ?? []), avaliacao];
  await cofre.gravar(chaveDaFila(slug), JSON.stringify(fila));
}

/** Sem conexão ou servidor fora: para e tenta depois. 4xx: descarta (versão ou resposta que não existe mais). */
const tentarDepois = (falha: unknown): boolean => falha instanceof ErroApi && (falha.status === 0 || falha.status >= 500);

export async function enviarAvaliacoes(requisitar: Requisitor, cofre: Cofre, slug: string): Promise<number> {
  const fila = (await lerJson<Avaliacao[]>(cofre, chaveDaFila(slug))) ?? [];
  let enviadas = 0;
  for (const avaliacao of fila) {
    try {
      await requisitar('POST', `/eventos/${encodeURIComponent(slug)}/assistente/avaliacoes`, { corpo: avaliacao });
    } catch (falha) {
      if (tentarDepois(falha)) break;
    }
    enviadas++;
  }
  const resto = fila.slice(enviadas);
  if (resto.length) await cofre.gravar(chaveDaFila(slug), JSON.stringify(resto));
  else await cofre.apagar(chaveDaFila(slug));
  return enviadas;
}
