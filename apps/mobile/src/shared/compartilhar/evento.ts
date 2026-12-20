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

export function mensagemDoEvento(evento: EventoParaCompartilhar, base: string = API_URL): string {
  return `${evento.nome}\n${periodo(evento.inicio, evento.fim)}, ${evento.local}\n${linkDoEvento(evento.slug, base)}`;
}

/** Abre o menu de compartilhar. Fechar o menu sem escolher não é erro. */
export async function compartilharEvento(evento: EventoParaCompartilhar): Promise<void> {
  try {
    await Share.share({ title: evento.nome, message: mensagemDoEvento(evento) });
  } catch {
    // O sistema recusou abrir o menu (raro); a página continua como estava.
  }
}
