/** Uma escolha da pessoa (o ponto, o portão) guardada no cofre, para voltar igual depois de fechar o app. */
import { useCallback, useEffect, useState } from 'react';
import type { Cofre } from '../armazenamento/cofre';

export function useEscolhaGuardada<Valor extends string | null>(cofre: Cofre, chave: string, inicial: Valor) {
  const [valor, setValor] = useState<Valor | string>(inicial);
  useEffect(() => {
    let vivo = true;
    void cofre.ler(chave).then((salvo) => {
      if (vivo && salvo) setValor(salvo);
    }).catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [cofre, chave]);
  const escolher = useCallback((novo: string) => {
    setValor(novo);
    void cofre.gravar(chave, novo).catch(() => undefined);
  }, [cofre, chave]);
  return [valor, escolher] as const;
}
