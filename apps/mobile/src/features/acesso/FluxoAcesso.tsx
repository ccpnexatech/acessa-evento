/**
 * Máquina de estados do acesso: entrar → código → (primeiro acesso → o que ajuda) → pronto.
 * Recebe a API e o armazenamento por parâmetro (injeção), para teste e troca.
 */
import { useState } from 'react';
import type { Cofre } from '../../shared/armazenamento/cofre';
import type { ApiAcesso, Conta } from '../../shared/sessao/api';
import type { ArmazenamentoSessao } from '../../shared/sessao/armazenamento';
import { concluirPrimeiroAcesso, entrarComCodigo } from './entrada';
import { EtapaAjuda } from './EtapaAjuda';
import { EtapaConvite } from './EtapaConvite';
import { EtapaCodigo } from './EtapaCodigo';
import { EtapaEntrar } from './EtapaEntrar';
import { EtapaPrimeiroAcesso } from './EtapaPrimeiroAcesso';

type Passo = { tipo: 'convite' } | { tipo: 'entrar' } | { tipo: 'codigo'; email: string } | { tipo: 'primeiro-acesso'; conta: Conta } | { tipo: 'ajuda'; conta: Conta };

interface Props {
  readonly api: ApiAcesso;
  readonly sessao: ArmazenamentoSessao;
  /** Onde fica, neste celular, o que ajuda a pessoa a participar. */
  readonly cofre: Cofre;
  readonly onPronto: (conta: Conta) => void;
  readonly onExplorar?: () => void;
}

export function FluxoAcesso({ api, sessao, cofre, onPronto, onExplorar }: Props) {
  const [passo, setPasso] = useState<Passo>({ tipo: onExplorar ? 'convite' : 'entrar' });
  const pedirCodigo = async (email: string) => {
    await api.pedirCodigo(email);
    setPasso({ tipo: 'codigo', email });
  };
  const entrar = async (email: string, codigo: string) => {
    const conta = await entrarComCodigo(api, sessao, email, codigo);
    if (conta.primeiroAcessoPendente) setPasso({ tipo: 'primeiro-acesso', conta });
    else onPronto(conta);
  };
  switch (passo.tipo) {
    case 'convite':
      return <EtapaConvite onEmail={() => setPasso({ tipo: 'entrar' })} onExplorar={onExplorar ?? (() => undefined)} />;
    case 'entrar':
      return <EtapaEntrar {...(onExplorar ? { onVoltar: () => setPasso({ tipo: 'convite' }) } : {})} onPedirCodigo={pedirCodigo} />;
    case 'codigo':
      return (
        <EtapaCodigo email={passo.email} onVoltar={() => setPasso({ tipo: 'entrar' })}
          onReenviar={() => api.pedirCodigo(passo.email)} onEntrar={(codigo) => entrar(passo.email, codigo)} />
      );
    case 'primeiro-acesso':
      return <EtapaPrimeiroAcesso nomeInicial={passo.conta.nomeCracha ?? ''} onConcluir={async (dados) => setPasso({ tipo: 'ajuda', conta: await concluirPrimeiroAcesso(api, dados) })} />;
    case 'ajuda':
      return <EtapaAjuda cofre={cofre} onPronto={() => onPronto(passo.conta)} />;
  }
}
