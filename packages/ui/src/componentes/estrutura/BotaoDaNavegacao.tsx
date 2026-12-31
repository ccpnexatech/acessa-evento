/**
 * Um botão da navegação flutuante (ADR 0049). Ativo: pílula escura com ícone
 * e nome. Inativo: só o ícone, com o nome para o leitor de tela. Central:
 * círculo na cor de destaque, a ação principal do app.
 */
import { View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { useTema } from '../../tema/contexto.ts';
import { Icone } from '../base/Icone.tsx';
import type { NomeIcone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

export interface ItemDaNavegacao {
  readonly chave: string;
  readonly rotulo: string;
  readonly icone: NomeIcone;
  readonly ativo: boolean;
  readonly central?: boolean;
  readonly testID?: string;
  readonly aoTocar: () => void;
}

const MOLA_FIRME = LinearTransition.springify().stiffness(300).damping(24);

export function BotaoDaNavegacao({ item }: { readonly item: ItemDaNavegacao }) {
  const { cartela, tema, reduzirMovimento } = useTema();
  const corDoIcone = item.central ? cartela.sobreDestaque : item.ativo ? cartela.fundo : cartela.texto;
  const forma = item.central
    ? 'h-14 w-14 items-center justify-center rounded-pilula bg-destaque'
    : item.ativo
      ? 'h-12 flex-row items-center gap-2 rounded-pilula bg-texto pl-3 pr-4'
      : 'h-12 w-12 items-center justify-center rounded-pilula';
  return (
    <Tocavel
      accessibilityRole="tab"
      accessibilityLabel={item.rotulo}
      accessibilityState={{ selected: item.ativo }}
      vibracao="selecao"
      testID={item.testID}
      onPress={item.aoTocar}
    >
      <Animated.View layout={reduzirMovimento ? undefined : MOLA_FIRME}>
        {/* A chave refaz a pílula ao trocar o contraste: no Android, ela perdia os cantos redondos. */}
        <View key={`${tema}-${String(item.ativo)}`} className={forma}>
          <Icone nome={item.icone} cor={corDoIcone} />
          {item.ativo && !item.central ? <Texto variante="rotulo" tom="fundo">{item.rotulo}</Texto> : null}
        </View>
      </Animated.View>
    </Tocavel>
  );
}
