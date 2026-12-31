/** O ingresso do evento que está nascendo: o que ainda falta aparece como lugar vazio. */
import type { PropsBilhete } from '@acessa-evento/ui';
import { canhotoDoEvento, hojeEmFortaleza } from '../../shared/evento/bilhete';
import { dataIso } from './campos';
import type { RascunhoEvento } from './modelo';

export function bilheteDoRascunho({ nome, tipo, inicio, fim, local }: RascunhoEvento): PropsBilhete {
  const dia = dataIso(inicio);
  const canhoto = dia ? canhotoDoEvento({ inicio: dia, fim: dataIso(fim) ?? dia }, hojeEmFortaleza()) : { canhoto: '?', detalhe: 'dia' };
  return { nome: nome.trim() || 'Nome do evento', onde: local.split(',')[0]?.trim() || 'Lugar', tipo, ...canhoto };
}
