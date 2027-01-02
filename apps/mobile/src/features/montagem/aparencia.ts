/** Como o evento aparece no painel de quem organiza: o canhoto, a situação e o dia curto. Regras puras. */
import { diasEntre, mesCurto, numeroDoDia } from '../../shared/evento/datas';
import { horasDoEvento } from './essenciais';
import { horaDe } from './horas';
import type { EventoMontado } from './modelo';

/** "13 de mar"; "13 e 14 mar"; "13 a 16 mar"; "até 2 abr" quando vira o mês. */
export function diaCurto(inicio: string, fim: string): string {
  if (inicio === fim) return `${numeroDoDia(inicio)} de ${mesCurto(inicio)}`;
  if (inicio.slice(0, 7) !== fim.slice(0, 7)) return `até ${numeroDoDia(fim)} ${mesCurto(fim)}`;
  return `${numeroDoDia(inicio)}${diasEntre(inicio, fim) === 1 ? ' e ' : ' a '}${numeroDoDia(fim)} ${mesCurto(fim)}`;
}

export const canhotoDoPainel = (evento: EventoMontado): { hora: string; dia: string } =>
  (evento.semDia ? { hora: '', dia: '' } : { hora: horaDe(horasDoEvento(evento).abre), dia: diaCurto(evento.inicio, evento.fim) });

export function situacaoCurta({ publicado, situacao, confirmados = 0 }: EventoMontado): string {
  if (situacao === 'cancelado') return 'Cancelado';
  if (!publicado) return 'Só você vê';
  return confirmados ? `${confirmados} ${confirmados === 1 ? 'ingresso' : 'ingressos'}` : 'Inscrições abertas';
}

/** Quantas coisas já há numa peça, do jeito que a linha do painel diz. */
const CONTAGEM: Readonly<Record<string, readonly [string, string]>> = { programacao: ['atividade', 'atividades'], salas: ['sala', 'salas'], palestrantes: ['pessoa', 'pessoas'], equipe: ['pessoa', 'pessoas'] };
export const quantosHa = (peca: string, total: number): string => {
  const [um, varios] = CONTAGEM[peca] ?? ['item', 'itens'];
  return `${total} ${total === 1 ? um : varios}`;
};

/** O lugar cabe em duas linhas curtas do ingresso. */
export function lugarNoIngresso({ semLugar, local }: Pick<EventoMontado, 'semLugar' | 'local'>): string {
  const curto = local.split(',')[0]?.trim() ?? '';
  return semLugar ? '' : curto.length > 30 ? `${curto.slice(0, 28)}…` : curto;
}
