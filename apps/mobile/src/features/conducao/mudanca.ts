/** Adiar e cancelar: os dias que o app sugere, os motivos e o que acontece com quem já tem ingresso. Regras puras. */
import { diaEMes, diasEntre } from '../../shared/evento/datas';
import type { EventoCuidado } from './modelo';

export type Acao = 'adiar' | 'cancelar';
export const ACOES = [{ valor: 'adiar', rotulo: 'Adiar', dica: 'O evento acontece em outro dia' }, { valor: 'cancelar', rotulo: 'Cancelar', dica: 'O evento não acontece mais' }] as const;
export const MOTIVOS = ['O lugar não ficou pronto', 'Faltou apoio', 'Motivo de saúde', 'Outro'] as const;

const somar = (dia: string, dias: number): string => new Date(Date.parse(`${dia}T12:00:00Z`) + dias * 86_400_000).toISOString().slice(0, 10);

export interface NovoPeriodo { readonly inicio: string; readonly fim: string; readonly nome: string }

/** O mesmo dia da semana, uma, duas e quatro semanas depois, com a mesma duração. */
export const periodosSugeridos = ({ inicio, fim }: Pick<EventoCuidado, 'inicio' | 'fim'>, hoje: string): NovoPeriodo[] =>
  [7, 14, 28].map((dias) => {
    const [novo, ultimo] = [somar(inicio, dias), somar(fim, dias)];
    const mesmoMes = novo.slice(0, 7) === ultimo.slice(0, 7);
    const nome = novo === ultimo ? diaEMes(novo, hoje) : `${mesmoMes ? Number(novo.slice(8)) : diaEMes(novo, ultimo)}${diasEntre(novo, ultimo) === 1 ? ' e ' : ' a '}${diaEMes(ultimo, hoje)}`;
    return { inicio: novo, fim: ultimo, nome };
  });

export const pessoasEscritas = (total: number): string => (total === 1 ? '1 pessoa' : `${total.toLocaleString('pt-BR')} pessoas`);
export const depoisDeMudar = (acao: Acao, total: number): string =>
  total === 0 ? 'Ninguém tinha ingresso ainda, então não saiu nenhum aviso.' : `${pessoasEscritas(total)} ${total === 1 ? 'foi avisada' : 'foram avisadas'}. ${acao === 'adiar' ? 'Os ingressos já valem para o novo dia.' : 'Os ingressos não valem mais.'}`;
export const consequencias = (acao: Acao, total: number): readonly (readonly [string, string])[] => (total === 0 ? [['Ninguém pegou ingresso ainda', 'Não há quem avisar']] : [
  [`${pessoasEscritas(total)} ${total === 1 ? 'recebe' : 'recebem'} um aviso agora`, acao === 'adiar' ? 'O ingresso já vale para o novo dia' : 'No app e por e-mail'],
  acao === 'adiar' ? ['Quem não puder ir devolve o ingresso', 'Pelo próprio app, e a vaga abre para outra pessoa'] : ['Quem pagou recebe tudo de volta', 'Pelo mesmo jeito que pagou'],
]);
