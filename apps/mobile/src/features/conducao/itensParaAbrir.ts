/** O principal de um evento em rascunho, com o que já está escolhido. */
import type { ItemParaAbrir } from '../../shared/organizador/FaltaParaAbrir';
import { nomesDasAjudas } from '../../shared/vitrine/interesses';
import type { RecursoEvento } from '../../shared/vitrine/vocabulario';
import { quandoEscrito } from '../../shared/evento/datas';
import type { EventoConduzido } from './modelo';

export const itensParaAbrir = (evento: EventoConduzido, hoje: string): readonly ItemParaAbrir[] => [
  { id: 'quando', titulo: 'Dia e hora', valor: quandoEscrito(evento, hoje) },
  { id: 'sobre', titulo: 'Lugar', valor: evento.local },
  { id: 'vagas', titulo: 'Ingressos', valor: evento.vagas ? `${evento.vagas} vagas, de graça` : null },
  { id: 'acessibilidade', titulo: 'Para todo mundo participar', valor: nomesDasAjudas({ recursos: evento.recursosOferecidos as readonly RecursoEvento[], tipos: [] }) || null },
];
