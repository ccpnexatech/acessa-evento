/**
 * Áreas do sistema: as margens dos 4 lados (no iPhone Duo a barra da câmera
 * fica deitada, à esquerda ou à direita; ADR 0044) e a barra de status, com o
 * estilo de ícones do tema do app (D2).
 */
import { useContext } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { useTema } from '../../tema/ProvedorKit.tsx';

const SEM_MARGEM = { top: 0, bottom: 0, left: 0, right: 0 };

/** Margens do sistema; fora de um SafeAreaProvider (testes), zero. */
export function useMargensSeguras() {
  return useContext(SafeAreaInsetsContext) ?? SEM_MARGEM;
}

export function BarraDeStatus() {
  const { modo } = useTema();
  // Edge-to-edge: a barra é transparente; só o estilo dos ícones segue o tema do app.
  return <StatusBar barStyle={modo === 'escuro' ? 'light-content' : 'dark-content'} />;
}
