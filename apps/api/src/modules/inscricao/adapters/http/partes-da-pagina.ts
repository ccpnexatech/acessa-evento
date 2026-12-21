/** Pedaços da página do evento: capa, etiquetas Open Graph e lista de recursos. */
import type { DetalheEvento } from '../../domain/inscricao.ts';
import { NOME_RECURSO, escapar } from './texto-do-evento.ts';

export interface Capa {
  readonly url: string;
  readonly alt: string;
}

export const capaDo = (evento: DetalheEvento): Capa | null =>
  evento.capaUrl && evento.capaDescricao ? { url: escapar(evento.capaUrl), alt: escapar(evento.capaDescricao) } : null;

/** Etiquetas para a prévia do link no WhatsApp e nas redes. Nome e resumo já chegam escapados. */
export function etiquetasOpenGraph(nome: string, resumo: string, capa: Capa | null): string {
  return [
    `<meta property="og:type" content="website">`,
    `<meta property="og:locale" content="pt_BR">`,
    `<meta property="og:site_name" content="Acessa Evento">`,
    `<meta property="og:title" content="${nome}">`,
    `<meta property="og:description" content="${resumo}">`,
    ...(capa ? [`<meta property="og:image" content="${capa.url}">`, `<meta property="og:image:alt" content="${capa.alt}">`] : []),
    `<meta name="twitter:card" content="${capa ? 'summary_large_image' : 'summary'}">`,
  ].join('\n');
}

export const listaDeRecursos = (evento: DetalheEvento): string =>
  evento.recursosOferecidos.length
    ? `<ul>${evento.recursosOferecidos.map((recurso) => `<li>${escapar(NOME_RECURSO[recurso])}</li>`).join('')}</ul>`
    : '<p class="suave">A organização ainda não informou.</p>';
