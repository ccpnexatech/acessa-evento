/**
 * Máquina de estados do acesso: entrar → código → (primeiro acesso) → pronto.
 * Recebe a API e o armazenamento por parâmetro (injeção), para teste e troca.
 */
import { useState } from 'react';
import type { ApiAcesso, Conta } from '../../shared/sessao/api';
import type { ArmazenamentoSessao } from '../../shared/sessao/armazenamento';
import { EtapaCodigo } from './EtapaCodigo';
import { EtapaEntrar } from './EtapaEntrar';
import { EtapaPrimeiroAcesso } from './EtapaPrimeiroAcesso';

import { VERSAO_TERMOS } from '../../shared/termos/textos';

export { VERSAO_TERMOS };

type Passo = { tipo: 'entrar' } | { tipo: 'codigo'; email: string } | { tipo: 'primeiro-acesso'; conta: Conta };

interface Props {
  readonly api: ApiAcesso;
  readonly sessao: ArmazenamentoSessao;
  readonly onPronto: (conta: Conta) => void;
  readonly onExplorar?: () => void;
}

export function FluxoAcesso({ api, sessao, onPronto, onExplorar }: Props) {
  const [passo, setPasso] = useState<Passo>({ tipo: 'entrar' });

  switch (passo.tipo) {
    case 'entrar':
      return (
        <EtapaEntrar
          {...(onExplorar ? { onExplorar } : {})}
          onPedirCodigo={async (email) => {
            await api.pedirCodigo(email);
            setPasso({ tipo: 'codigo', email });
          }}
        />
      );
    case 'codigo':
      return (
        <EtapaCodigo
          email={passo.email}
          onVoltar={() => setPasso({ tipo: 'entrar' })}
          onReenviar={() => api.pedirCodigo(passo.email)}
          onEntrar={async (codigo) => {
            const entrada = await api.entrar(passo.email, codigo);
            await sessao.guardar(entrada.token);
            const conta = await api.obterConta();
            if (conta.primeiroAcessoPendente) setPasso({ tipo: 'primeiro-acesso', conta });
            else onPronto(conta);
          }}
        />
      );
    case 'primeiro-acesso':
      return (
        <EtapaPrimeiroAcesso
          nomeInicial={passo.conta.nomeCracha ?? ''}
          onConcluir={async ({ nomeCracha, aceitaTermos }) => {
            onPronto(await api.concluirPrimeiroAcesso({ nomeCracha, aceitaTermos, versaoTermos: VERSAO_TERMOS }));
          }}
        />
      );
  }
}
