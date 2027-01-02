/** O que ajuda a pessoa a participar. Fica só neste aparelho e já chega marcado quando ela pega um ingresso (ADR 0060). */
import { Tela, Texto } from '@acessa-evento/ui';
import { GradeDeAjudas } from '../../shared/vitrine/GradeDeAjudas';
import { SEM_INTERESSES } from '../../shared/vitrine/interesses';
import type { Interesses } from '../../shared/vitrine/interesses';

interface Props {
  readonly interesses: Interesses | undefined;
  readonly onMudar: (interesses: Interesses) => void;
  readonly onVoltar: () => void;
}

export const TelaOQueAjuda = ({ interesses = SEM_INTERESSES, onMudar, onVoltar }: Props) => (
  <Tela titulo="O que ajuda você" texto="Vale para todos os eventos. Os eventos mostram se têm." voltar={onVoltar}>
    <GradeDeAjudas interesses={interesses} aoMudar={onMudar} />
    <Texto variante="legenda" tom="suave" className="px-1.5">A escolha fica só neste celular. Ela vai para um evento quando você pega o ingresso e confirma.</Texto>
  </Tela>
);
