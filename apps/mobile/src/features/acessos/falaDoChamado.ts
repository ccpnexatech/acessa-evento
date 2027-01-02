/** Como a equipe lê o que ajuda a pessoa. Regras puras. */
import { AJUDAS } from '../../shared/vitrine/vocabulario';
import type { Ajuda } from '../../shared/vitrine/vocabulario';

const JEITO: Readonly<Record<Ajuda, string>> = {
  libras: 'Usa Libras', legenda: 'Lê legenda', audiodescricao: 'Precisa de descrição em voz', acesso_sem_degraus: 'Vai por caminho sem degraus', acompanhante: 'Está com acompanhante', lugar_calmo: 'Prefere lugar calmo',
};
const LEMBRETE: Partial<Record<Ajuda, string>> = { libras: 'Fale em Libras', audiodescricao: 'Diga o seu nome ao chegar', legenda: 'Fale de frente ou escreva', lugar_calmo: 'Fale baixo e sem pressa', acesso_sem_degraus: 'Leve por caminho sem degraus' };
/** O que muda o jeito de chegar vem primeiro. */
const ORDEM: readonly Ajuda[] = ['libras', 'audiodescricao', 'legenda', 'lugar_calmo', 'acesso_sem_degraus'];

export const oQueUsa = (ajudas: readonly Ajuda[]): string => AJUDAS.filter(({ valor }) => ajudas.includes(valor)).map(({ valor }) => JEITO[valor]).join('. ');

export function lembreteParaQuemVai(ajudas: readonly Ajuda[]): string | null {
  const primeira = ORDEM.find((ajuda) => ajudas.includes(ajuda));
  return (primeira && LEMBRETE[primeira]) ?? null;
}
