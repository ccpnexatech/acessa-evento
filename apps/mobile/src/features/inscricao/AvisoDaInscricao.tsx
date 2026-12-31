/** Por que a pessoa pode ou não se inscrever, com texto e não só cor. */
import { Aviso } from '@acessa-evento/ui';
import type { SituacaoDaInscricao } from './paginaDoEvento';

export function AvisoDaInscricao({ situacao, nome, motivo }: { readonly situacao: SituacaoDaInscricao; readonly nome: string; readonly motivo?: string | null | undefined }) {
  if (situacao === 'inscrito') return <Aviso tom="sucesso" titulo={`Você vai: ${nome}`} />;
  if (situacao === 'cancelada') return <Aviso tom="erro" titulo="Este evento foi cancelado">{motivo ? `Motivo: ${motivo}` : 'Ele não vai mais acontecer.'}</Aviso>;
  if (situacao === 'fechada') return <Aviso titulo="As inscrições estão fechadas." />;
  return null;
}
