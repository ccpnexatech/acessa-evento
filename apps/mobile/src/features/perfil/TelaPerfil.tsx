/** Perfil (D+ do design): quem você é, organizar evento, ajuda, preferências, seus dados (LGPD) e sair. */
import { Tela } from '@acessa-evento/ui';
import { AtalhosDoPerfil } from './AtalhosDoPerfil';
import type { Atalhos } from './AtalhosDoPerfil';
import { CartaoDaConta } from './CartaoDaConta';
import { ConviteParaOrganizar } from './ConviteParaOrganizar';
import { PreferenciasDoPerfil } from './PreferenciasDoPerfil';
import { SaidaDaConta } from './SaidaDaConta';
import { SeusDados } from './SeusDados';
import type { AcoesDosDados } from './SeusDados';

interface Props extends Atalhos, AcoesDosDados {
  readonly nome: string;
  /** E-mail da conta, embaixo do nome. */
  readonly email?: string;
  readonly onSair: () => void;
  /** "Montar meu evento" (G1). */
  readonly onOrganizar?: () => void;
  /** Abre as boas-vindas de novo, para mudar contraste, vibração e interesses. */
  readonly onBoasVindas?: () => void;
  /** Quantos check-ins e leituras deste aparelho ainda não foram enviados (somem ao sair). */
  readonly contarPendentes?: () => Promise<number>;
}

export function TelaPerfil({ nome, email, onSair, onOrganizar, onBoasVindas, contarPendentes, ...acoes }: Props) {
  return (
    <Tela titulo="Perfil">
      <CartaoDaConta nome={nome} {...(email ? { email } : {})} />
      {onOrganizar ? <ConviteParaOrganizar onOrganizar={onOrganizar} /> : null}
      <AtalhosDoPerfil {...acoes} />
      <PreferenciasDoPerfil {...(onBoasVindas ? { onBoasVindas } : {})} />
      <SeusDados {...acoes} />
      <SaidaDaConta {...(contarPendentes ? { contarPendentes } : {})} onSair={onSair} />
    </Tela>
  );
}
