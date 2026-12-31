/** Perfil (D+ do design): quem você é, organizar evento, ajuda, preferências, seus dados (LGPD) e sair. */
import { Bloco, Linha, Tela } from '@acessa-evento/ui';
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
  readonly onAvisos?: () => void;
  readonly onSalvos?: () => void;
  /** Abre as boas-vindas de novo, para mudar contraste, vibração e interesses. */
  readonly onBoasVindas?: () => void;
  /** Quantos check-ins e leituras deste aparelho ainda não foram enviados (somem ao sair). */
  readonly contarPendentes?: () => Promise<number>;
}

export function TelaPerfil({ nome, email, onSair, onOrganizar, onAvisos, onSalvos, onBoasVindas, contarPendentes, ...acoes }: Props) {
  return (
    <Tela titulo="Perfil">
      <CartaoDaConta nome={nome} {...(email ? { email } : {})} />
      {onAvisos || onSalvos ? (
        <Bloco>
          {onAvisos ? <Linha icone="avisos" titulo="Avisos" descricao="O que mudou nos seus eventos" onPress={onAvisos} /> : null}
          {onSalvos ? <Linha icone="salvar" titulo="Salvos" descricao="Eventos que você guardou" onPress={onSalvos} /> : null}
        </Bloco>
      ) : null}
      {onOrganizar ? <ConviteParaOrganizar onOrganizar={onOrganizar} /> : null}
      <AtalhosDoPerfil {...acoes} />
      <PreferenciasDoPerfil {...(onBoasVindas ? { onBoasVindas } : {})} />
      <SeusDados {...acoes} />
      <SaidaDaConta {...(contarPendentes ? { contarPendentes } : {})} onSair={onSair} />
    </Tela>
  );
}
