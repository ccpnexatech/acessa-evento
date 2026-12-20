/**
 * Compartilhar um evento pelo menu do próprio celular (ADR 0047). O link é a
 * página pública da API, que mostra a prévia no WhatsApp e abre o app.
 */
import { Share } from 'react-native';
import { API_URL } from '../config';
import { periodo } from '../formato';

export interface EventoParaCompartilhar {
  readonly slug: string;
  readonly nome: string;
  readonly inicio: string;
  readonly fim: string;
  readonly local: string;
}

export function linkDoEvento(slug: string, base: string = API_URL): string {
  return `${base}/e/${encodeURIComponent(slug)}`;
}

export function mensagemDoEvento(e: EventoParaCompartilhar, base: string = API_URL): string {
  return `${e.nome}\n${periodo(e.inicio, e.fim)}, ${e.local}\n${linkDoEvento(e.slug, base)}`;
}

/** Abre o menu de compartilhar. Fechar o menu sem escolher não é erro. */
export async function compartilharEvento(e: EventoParaCompartilhar): Promise<void> {
  try {
    await Share.share({ title: e.nome, message: mensagemDoEvento(e) });
  } catch {
    // O sistema recusou abrir o menu (raro); a página continua como estava.
  }
}
