/** Convites para entrar numa equipe, com o botão de aceitar. */
import { Botao, Secao } from '@acessa-evento/ui';
import { CartaoDeArea } from './CartaoDeArea';
import { papeisPorExtenso, tituloDoConvite } from './modelo';
import type { Convite } from './modelo';

interface PropsConvites {
  readonly convites: readonly Convite[];
  readonly aceitando: string | null;
  readonly onAceitar: (id: string) => void;
}

export function ConvitesDaEquipe({ convites, aceitando, onAceitar }: PropsConvites) {
  if (!convites.length) return null;
  return (
    <Secao titulo="Convites">
      {convites.map((convite) => (
        <CartaoDeArea key={convite.id} tom="atencao" titulo={`Você foi convidado para a equipe: ${tituloDoConvite(convite)}`} linhas={[`Papéis: ${papeisPorExtenso(convite.papeis)}.`]}>
          <Botao rotulo={`Aceitar convite de ${tituloDoConvite(convite)}`} rotuloCarregando="Aceitando…" carregando={aceitando === convite.id} onPress={() => onAceitar(convite.id)} />
        </CartaoDeArea>
      ))}
    </Secao>
  );
}
