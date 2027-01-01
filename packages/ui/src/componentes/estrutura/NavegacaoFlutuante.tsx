/**
 * Navegação principal do app (ADR 0058): uma pílula clara de 276 por 72 que
 * flutua sobre o conteúdo, só com ícones. O nome de cada aba vai para o leitor
 * de tela e aparece num balão enquanto o dedo segura o botão.
 */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { BotaoDaNavegacao } from './BotaoDaNavegacao.tsx';
import type { ItemDaNavegacao } from './BotaoDaNavegacao.tsx';
import { Esmaecer } from './Esmaecer.tsx';
import { useMargensSeguras } from './MargensSeguras.tsx';

export function NavegacaoFlutuante({ itens }: { readonly itens: readonly ItemDaNavegacao[] }) {
  const { cartela, modo } = useTema();
  const margens = useMargensSeguras();
  return (
    <View pointerEvents="box-none" style={estilos.area}>
      <Esmaecer lado="base" altura={margens.bottom + 98} cheio={0.82} />
      <View
        accessibilityRole="tablist"
        accessibilityLabel="Navegação principal"
        testID="navegacao-flutuante"
        style={[estilos.pilula, { backgroundColor: cartela.superficie, marginBottom: Math.max(margens.bottom, 16) + 8, width: 20 + 52 * itens.length + 16 * (itens.length - 1) }, modo === 'alto-contraste' && { borderWidth: 2, borderColor: cartela.texto }]}
      >
        {itens.map((item) => <BotaoDaNavegacao key={item.chave} item={item} />)}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  area: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  pilula: { height: 72, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 10, borderRadius: 36, boxShadow: '0 10px 30px rgba(20, 20, 30, 0.14)' },
});
