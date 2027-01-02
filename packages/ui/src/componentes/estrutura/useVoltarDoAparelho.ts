/** O gesto ou botão de voltar do Android fecha o que está por cima, em vez de sair da tela. */
import { useEffect, useRef } from 'react';
import { BackHandler } from 'react-native';

export function useVoltarDoAparelho(aoVoltar: () => void): void {
  const atual = useRef(aoVoltar);
  atual.current = aoVoltar;
  useEffect(() => {
    const ouvinte = BackHandler.addEventListener('hardwareBackPress', () => { atual.current(); return true; });
    return () => ouvinte.remove();
  }, []);
}
