/**
 * Boas-vindas (B+ do design): abertura, ver, movimento, interesses, o que o
 * app pede e pronto. Dá para pular a qualquer hora e rever pelo Perfil.
 * As escolhas de ver e de vibração vão para o kit (que as guarda); os
 * interesses ficam no cofre deste aparelho.
 */
import { useEffect, useState } from 'react';
import type { Cofre } from '../../shared/armazenamento/cofre';
import { SEM_INTERESSES, gravarInteresses, lerInteresses } from '../../shared/vitrine/interesses';
import type { Interesses } from '../../shared/vitrine/interesses';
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
  const [interesses, setInteresses] = useState<Interesses>(SEM_INTERESSES);

  useEffect(() => {
    let vivo = true;
    void lerInteresses(cofre).then((novos) => vivo && setInteresses(novos));
    return () => {
      vivo = false;
    };
  }, [cofre]);

  const mudarInteresses = (novos: Interesses) => {
    setInteresses(novos);
    void gravarInteresses(cofre, novos).catch(() => undefined);
  };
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
