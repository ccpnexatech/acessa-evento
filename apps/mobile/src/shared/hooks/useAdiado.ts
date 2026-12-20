/** Devolve o valor só depois que ele para de mudar por `ms`: a busca não chama a API a cada letra. */
import { useEffect, useState } from 'react';

export function useAdiado<T>(valor: T, ms = 350): T {
  const [adiado, setAdiado] = useState(valor);
  useEffect(() => {
    const espera = setTimeout(() => setAdiado(valor), ms);
    return () => clearTimeout(espera);
  }, [valor, ms]);
  return adiado;
}
