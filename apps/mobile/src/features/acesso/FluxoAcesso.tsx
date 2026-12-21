/**
 * Máquina de estados do acesso: entrar → código → (primeiro acesso) → pronto.
 * Recebe a API e o armazenamento por parâmetro (injeção), para teste e troca.
 */
import { useState } from 'react';
import type { ApiAcesso, Conta } from '../../shared/sessao/api';
import type { ArmazenamentoSessao } from '../../shared/sessao/armazenamento';
import { concluirPrimeiroAcesso, entrarComCodigo } from './entrada';
import { EtapaCodigo } from './EtapaCodigo';
import { EtapaEntrar } from './EtapaEntrar';
import { EtapaPrimeiroAcesso } from './EtapaPrimeiroAcesso';

type Passo = { tipo: 'entrar' } | { tipo: 'codigo'; email: string } | { tipo: 'primeiro-acesso'; conta: Conta };

interface Props {
  readonly api: ApiAcesso;
  readonly sessao: ArmazenamentoSessao;
  readonly onPronto: (conta: Conta) => void;
  readonly onExplorar?: () => void;
}

export function FluxoAcesso({ api, sessao, onPronto, onExplorar }: Props) {
  const [passo, setPasso] = useState<Passo>({ tipo: 'entrar' });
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
    case 'entrar':
      return <EtapaEntrar {...(onExplorar ? { onExplorar } : {})} onPedirCodigo={pedirCodigo} />;
    case 'codigo':
      return (
        <EtapaCodigo email={passo.email} onVoltar={() => setPasso({ tipo: 'entrar' })}
          onReenviar={() => api.pedirCodigo(passo.email)} onEntrar={(codigo) => entrar(passo.email, codigo)} />
      );
    case 'primeiro-acesso':
      return <EtapaPrimeiroAcesso nomeInicial={passo.conta.nomeCracha ?? ''} onConcluir={async (dados) => onPronto(await concluirPrimeiroAcesso(api, dados))} />;
  }
}
