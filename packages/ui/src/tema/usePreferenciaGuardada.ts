/** Uma escolha entre valores conhecidos: lê do cofre ao abrir, muda na hora e grava. Valor estranho no cofre é ignorado. */
import { useCallback, useEffect, useState } from 'react';
import type { Guarda } from '../adaptadores.ts';

export function usePreferenciaGuardada<Valor extends string>(cofre: Guarda | undefined, chave: string, validos: readonly Valor[], padrao: Valor): readonly [Valor, (valor: Valor) => void] {
  const [valor, setValor] = useState<Valor>(padrao);
  useEffect(() => {
    let vivo = true;
    void cofre?.ler(chave).then((texto) => {
      if (vivo && texto && (validos as readonly string[]).includes(texto)) setValor(texto as Valor);
    }).catch(() => undefined);
    return () => {
      vivo = false;
    };
    // A lista de valores é fixa em quem chama.
  }, [cofre, chave]);
  const definir = useCallback((novo: Valor) => {
    setValor(novo);
    void cofre?.gravar(chave, novo).catch(() => undefined);
  }, [cofre, chave]);
  return [valor, definir];
}
