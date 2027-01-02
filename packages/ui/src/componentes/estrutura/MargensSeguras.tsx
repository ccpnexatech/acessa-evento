/**
 * Áreas do sistema: as margens dos 4 lados (no iPhone Duo a barra da câmera
 * fica deitada, à esquerda ou à direita; ADR 0044) e a barra de status, com o
 * estilo de ícones do tema do app (D2).
 */
import { useContext } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { contraste } from '../../cor/index.ts';
import { useTema } from '../../tema/contexto.ts';

const SEM_MARGEM = { top: 0, bottom: 0, left: 0, right: 0 };

/** Margens do sistema; fora de um SafeAreaProvider (testes), zero. */
export function useMargensSeguras() {
  return useContext(SafeAreaInsetsContext) ?? SEM_MARGEM;
}

/** `sobre`: a cor da página no alto, quando não é a do tema. O relógio e a bateria precisam aparecer em cima dela. */
export function BarraDeStatus({ sobre }: { readonly sobre?: string }) {
  const { modo } = useTema();
  // Edge-to-edge: a barra é transparente; só o estilo dos ícones muda.
  const claros = sobre ? contraste(sobre, '#ffffff') > 3 : modo === 'escuro';
  return <StatusBar barStyle={claros ? 'light-content' : 'dark-content'} />;
}
