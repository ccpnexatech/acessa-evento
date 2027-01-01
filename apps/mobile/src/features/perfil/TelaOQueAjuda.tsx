/** O que ajuda a pessoa a participar. Fica só neste aparelho e já chega marcado quando ela pega um ingresso. */
import { Bloco, Interruptor, Tela, Texto } from '@acessa-evento/ui';
import { SEM_INTERESSES } from '../../shared/vitrine/interesses';
import type { Interesses } from '../../shared/vitrine/interesses';
import { FILTROS_RECURSO } from '../../shared/vitrine/vocabulario';

interface Props {
  readonly interesses: Interesses | undefined;
  readonly onMudar: (interesses: Interesses) => void;
  readonly onVoltar: () => void;
}

export function TelaOQueAjuda({ interesses = SEM_INTERESSES, onMudar, onVoltar }: Props) {
  const { recursos } = interesses;
  return (
    <Tela titulo="O que ajuda você" texto="Marque o que você usa. Os eventos mostram se têm." voltar={onVoltar}>
      <Bloco>
        {FILTROS_RECURSO.map(({ valor, curto }) => (
          <Interruptor key={valor} rotulo={curto} ligado={recursos.includes(valor)}
            onMudar={(ligado) => onMudar({ ...interesses, recursos: ligado ? [...recursos, valor] : recursos.filter((recurso) => recurso !== valor) })} />
        ))}
      </Bloco>
      <Texto variante="legenda" tom="suave" className="px-1.5">A escolha fica só neste celular. Nenhuma organização vê.</Texto>
    </Tela>
  );
}
