/**
 * Seção com título; agrupa cartões e linhas.
 */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { Titulo } from '../base/Texto.tsx';

export function Secao({ titulo, children, acao }: { readonly titulo: string; readonly children: ReactNode; readonly acao?: ReactNode }) {
  return (
    <View style={estilos.secao}>
      <View style={estilos.cabecalhoSecao}>
        <Titulo nivel="secao" style={estilos.flex}>{titulo}</Titulo>
        {acao}
      </View>
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  secao: { gap: espaco['3'] },
  cabecalhoSecao: { flexDirection: 'row', alignItems: 'center', gap: espaco['2'] },
});
