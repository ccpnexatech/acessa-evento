/** Expo Router mostra isto quando uma tela quebra, no lugar da tela vermelha; o erro vai para o relator. */
import { useEffect } from 'react';
import { ProvedorKit } from '@acessa-evento/ui';
import { relator } from './monitoramento';
import { TelaErro } from './TelaErro';

export function LimiteDeErro({ error, retry }: { readonly error: Error; readonly retry: () => Promise<void> }) {
  useEffect(() => {
    relator().capturar(error, { etiquetas: { origem: 'tela' } });
  }, [error]);
  return (
    <ProvedorKit>
      <TelaErro onTentarDeNovo={() => void retry()} />
    </ProvedorKit>
  );
}
