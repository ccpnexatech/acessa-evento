/** Por que a pessoa pode ou não se inscrever, com texto e não só cor. */
import { Aviso } from '@acessa-evento/ui';
import type { SituacaoDaInscricao } from './paginaDoEvento';

export function AvisoDaInscricao({ situacao, nome }: { readonly situacao: SituacaoDaInscricao; readonly nome: string }) {
  if (situacao === 'inscrito') return <Aviso tom="sucesso" titulo={`Inscrição confirmada: ${nome}`} />;
  if (situacao === 'fechada') return <Aviso titulo="As inscrições estão fechadas." />;
  if (situacao === 'esgotada') return <Aviso tom="aviso" titulo="Os ingressos esgotaram." />;
  return null;
}
