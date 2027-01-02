/** Os meses e os dias que a pessoa pode escolher, a partir de hoje. Regras puras. */
import type { DataDoMes } from '@acessa-evento/ui';
import { diaDaSemana, diaEMes, mesCurto } from '../../shared/evento/datas';

const MESES_A_FRENTE = 14;
const par = (numero: number): string => String(numero).padStart(2, '0');

/** "2027-01" em diante, com o nome curto na pílula; o ano só aparece quando muda. */
export function mesesParaEscolher(hoje: string): { valor: string; rotulo: string }[] {
  const [ano = 0, mes = 1] = hoje.split('-').map(Number);
  return Array.from({ length: MESES_A_FRENTE }, (_, adiante) => {
    const corrido = mes - 1 + adiante;
    const valor = `${ano + Math.floor(corrido / 12)}-${par((corrido % 12) + 1)}`;
    const virouOAno = valor.slice(0, 4) !== hoje.slice(0, 4);
    return { valor, rotulo: `${mesCurto(`${valor}-01`)}${virouOAno ? ` ${valor.slice(2, 4)}` : ''}` };
  });
}

export function diasDoMes(mes: string, hoje: string): DataDoMes[] {
  const [ano = 0, numeroDoMes = 1] = mes.split('-').map(Number);
  return Array.from({ length: new Date(Date.UTC(ano, numeroDoMes, 0)).getUTCDate() }, (_, indice) => {
    const dia = `${mes}-${par(indice + 1)}`;
    const semana = diaDaSemana(dia);
    return { dia, numero: String(indice + 1), semana: semana.slice(0, 3), fala: `${semana}, ${diaEMes(dia, hoje)}`, passou: dia <= hoje };
  });
}

export interface Dias { readonly inicio: string | null; readonly fim: string | null }

/** O primeiro toque começa; o segundo, mais adiante, termina; tocar de novo no mesmo dia desfaz. */
export function tocarNoDia({ inicio, fim }: Dias, dia: string): Dias {
  if (!inicio || fim) return { inicio: dia, fim: null };
  if (dia > inicio) return { inicio, fim: dia };
  return dia === inicio ? { inicio: null, fim: null } : { inicio: dia, fim: null };
}

/** "sáb, 13 de mar": o dia do evento na posição pedida. */
export function nomeDoDia(inicio: string, posicao: number): string {
  const dia = new Date(Date.parse(`${inicio}T12:00:00Z`) + posicao * 86_400_000).toISOString().slice(0, 10);
  return `${diaDaSemana(dia).slice(0, 3)}, ${Number(dia.slice(8))} de ${mesCurto(dia)}`;
}
