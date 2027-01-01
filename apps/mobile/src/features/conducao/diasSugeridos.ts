/** Para adiar: o mesmo dia da semana, uma, duas e três semanas depois, com a mesma duração. */
import { diasCurtos } from '../../shared/evento/bilhete';
import type { EventoConduzido } from './modelo';

const somarDias = (dia: string, dias: number): string => new Date(Date.parse(`${dia}T12:00:00Z`) + dias * 86_400_000).toISOString().slice(0, 10);

/** `dia` sai como a pessoa digitaria: 27/03/2027. */
export const diasSugeridos = ({ inicio, fim }: Pick<EventoConduzido, 'inicio' | 'fim'>): readonly { readonly rotulo: string; readonly dia: string }[] =>
  [7, 14, 21].map((dias) => {
    const novo = somarDias(inicio, dias);
    return { rotulo: diasCurtos(novo, somarDias(fim, dias)), dia: novo.split('-').reverse().join('/') };
  });
