/** Quando o assistente não resolve: os canais da organização. */
import { Tela } from '@acessa-evento/ui';
import { CartaoDoCanal } from './CartaoDoCanal';
import type { Canal } from './modelo';

interface Props {
  readonly canais: readonly Canal[];
  readonly abrirLink: (url: string) => void;
  readonly onVoltar: () => void;
}

export function TelaCanais({ canais, abrirLink, onVoltar }: Props) {
  return (
    <Tela titulo="Falar com a organização" voltar={onVoltar} rotuloVoltar="Voltar ao assistente">
      {canais.map((canal) => <CartaoDoCanal key={`${canal.tipo}-${canal.valor}`} canal={canal} abrirLink={abrirLink} />)}
    </Tela>
  );
}
