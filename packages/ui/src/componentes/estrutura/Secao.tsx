/**
 * Seção com título; agrupa cartões e linhas.
 */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Titulo } from '../base/Texto.tsx';

export function Secao({ titulo, children, acao, forte = false }: { readonly titulo: string; readonly children: ReactNode; readonly acao?: ReactNode; /** Título maior e mais pesado, das telas de quem organiza. */ readonly forte?: boolean }) {
  return (
    <View style={estilos.secao}>
      <View style={estilos.cabecalhoSecao}>
        <Titulo nivel="secao" {...(forte ? { variante: 'tituloMedio', peso: '700' } : {})} style={estilos.flex}>{titulo}</Titulo>
        {acao}
      </View>
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  secao: { gap: 14, marginTop: 8 },
  cabecalhoSecao: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4 },
});
