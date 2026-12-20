/**
 * Navegação principal do app (ADR 0049, rodapé do design): uma pílula clara
 * que flutua sobre o fundo, com sombra longa e fraca, e a ação central no meio.
 * Fica acima da barra de gestos e nunca passa de 420 pt, nem no tablet.
 */
import { View } from 'react-native';
import { BotaoDaNavegacao } from './BotaoDaNavegacao.tsx';
import type { ItemDaNavegacao } from './BotaoDaNavegacao.tsx';

export function NavegacaoFlutuante({ itens }: { readonly itens: readonly ItemDaNavegacao[] }) {
  return (
    <View className="bg-fundo px-6 pb-safe-offset-3 pt-2">
      <View
        accessibilityRole="tablist"
        accessibilityLabel="Navegação principal"
        testID="navegacao-flutuante"
        className="h-[68px] w-full max-w-[420px] flex-row items-center justify-between self-center rounded-pilula bg-superficie px-2.5 shadow-flutuante"
      >
        {itens.map((item) => <BotaoDaNavegacao key={item.chave} item={item} />)}
      </View>
    </View>
  );
}
