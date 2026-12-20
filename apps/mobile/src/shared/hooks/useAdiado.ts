/** Devolve o valor só depois que ele para de mudar por `ms`: a busca não chama a API a cada letra. */
import { useEffect, useState } from 'react';

export function useAdiado<T>(valor: T, ms = 350): T {
  const [adiado, setAdiado] = useState(valor);
  useEffect(() => {
    const t = setTimeout(() => setAdiado(valor), ms);
    return () => clearTimeout(t);
  }, [valor, ms]);
  return adiado;
}
