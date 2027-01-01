/** Três colunas de artes de evento, inclinadas, cada uma andando para um lado. */
import { Image, StyleSheet, View } from 'react-native';
import { Cena } from './Cena.tsx';
import { ARTES_DA_ENTRADA } from './imagens.ts';
import { Vaivem } from './Vaivem.tsx';

const COLUNAS = [
  { sobe: -60, artes: ['libras', 'cinema', 'feira', 'pixel', 'cordel', 'corrida'] },
  { sobe: -150, artes: ['pixel', 'cordel', 'corrida', 'forro', 'libras', 'cinema'] },
  { sobe: -20, artes: ['forro', 'libras', 'cinema', 'feira', 'pixel', 'cordel'] },
] as const;

export function CenaDeArtes({ altura }: { readonly altura: number }) {
  return (
    <Cena altura={altura} fundo="#ffffff" some={260}>
      <View style={estilos.colunas}>
        {COLUNAS.map(({ sobe, artes }, coluna) => (
          <Vaivem key={sobe} jeito="corre" de={coluna === 1 ? -90 : 0} ate={coluna === 1 ? 0 : -90} tempo={16_000} style={{ gap: 14, marginTop: sobe }}>
            {artes.map((arte) => <Image key={arte} source={ARTES_DA_ENTRADA[arte]} style={estilos.arte} />)}
          </Vaivem>
        ))}
      </View>
    </Cena>
  );
}

const estilos = StyleSheet.create({
  colunas: { position: 'absolute', left: -165, top: -40, flexDirection: 'row', gap: 14, transform: [{ rotate: '-11deg' }] },
  arte: { width: 222, height: 148, borderRadius: 22 },
});
