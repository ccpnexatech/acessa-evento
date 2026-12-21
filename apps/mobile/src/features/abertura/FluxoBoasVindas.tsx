/**
 * Boas-vindas (B+ do design): abertura, ver, movimento, interesses, o que o
 * app pede e pronto. Dá para pular a qualquer hora e rever pelo Perfil.
 * As escolhas de ver e de vibração vão para o kit (que as guarda); os
 * interesses ficam no cofre deste aparelho.
 */
import { useState } from 'react';
import type { Cofre } from '../../shared/armazenamento/cofre';
import { SEM_INTERESSES } from '../../shared/vitrine/interesses';
import { useInteresses } from '../../shared/vitrine/useInteresses';
import { EtapaInteresses } from './EtapaInteresses';
import { EtapaOi } from './EtapaOi';
import { EtapaPedidos } from './EtapaPedidos';
import { EtapaPronto } from './EtapaPronto';
import { EtapaSentir } from './EtapaSentir';
import { EtapaVer } from './EtapaVer';
import { anterior, proximo } from './modelo';
import type { Passo } from './modelo';

interface Props {
  readonly cofre: Cofre;
  /** Fim das boas-vindas para quem ainda não entrou: vai para o acesso. */
  readonly onEntrar: () => void;
  readonly onExplorar: () => void;
  /** Aberto de novo pelo Perfil: começa nos ajustes e termina com "Concluir". */
  readonly rever?: boolean;
}

export function FluxoBoasVindas({ cofre, onEntrar, onExplorar, rever = false }: Props) {
  const [passo, setPasso] = useState<Passo>(rever ? 'ver' : 'oi');
  const { interesses = SEM_INTERESSES, mudar: mudarInteresses } = useInteresses(cofre);
  const passos = {
    passo,
    onVoltar: () => (rever && passo === 'ver' ? onEntrar() : setPasso(anterior(passo))),
    onContinuar: () => setPasso(proximo(passo)),
    onPular: () => setPasso('pronto'),
  };

  switch (passo) {
    case 'oi':
      return <EtapaOi onComecar={() => setPasso('ver')} onEntrar={onEntrar} onExplorar={onExplorar} />;
    case 'ver':
      return <EtapaVer {...passos} />;
    case 'sentir':
      return <EtapaSentir {...passos} />;
    case 'interesses':
      return <EtapaInteresses {...passos} interesses={interesses} onMudar={mudarInteresses} />;
    case 'pedidos':
      return <EtapaPedidos {...passos} />;
    case 'pronto':
      return <EtapaPronto interesses={interesses} rever={rever} onEntrar={onEntrar} onExplorar={onExplorar} />;
  }
}
