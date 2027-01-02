/** Um botão da navegação flutuante (ADR 0058): só o ícone; a aba aberta tem um círculo cinza atrás. Segurando, um balão diz o nome. */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Icone } from '../base/Icone.tsx';
import type { NomeIcone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { Anima } from '../movimento/Anima.tsx';

export interface ItemDaNavegacao {
  readonly chave: string;
  readonly rotulo: string;
  readonly icone: NomeIcone;
  readonly ativo: boolean;
  /** Algo novo esperando (avisos): uma bolinha laranja, dita também no nome. */
  readonly novidade?: boolean;
  readonly testID?: string;
  readonly aoTocar: () => void;
}

export function BotaoDaNavegacao({ item }: { readonly item: ItemDaNavegacao }) {
  const { cartela, modo } = useTema();
  const forte = modo === 'alto-contraste';
  const cor = item.ativo ? (forte ? cartela.sobreMarca : cartela.texto) : forte ? cartela.texto : cartela.textoSuave;
  return (
    <Tocavel accessibilityRole="tab" accessibilityLabel={item.novidade ? `${item.rotulo}, tem aviso novo` : item.rotulo} accessibilityState={{ selected: item.ativo }} vibracao="selecao" testID={item.testID} onPress={item.aoTocar}>
      {({ pressed }: { pressed: boolean }) => (
        <View style={[estilos.botao, item.ativo && { backgroundColor: forte ? cartela.marca : cartela.superficieSuave }]}>
          <Icone nome={item.icone} tamanho={25} cor={cor} cheio={item.ativo && item.icone === 'ingresso'} />
          {item.novidade ? <View style={[estilos.bolinha, { borderColor: cartela.superficie }]} /> : null}
          {pressed ? <Anima jeito="balao" style={[estilos.balao, { backgroundColor: cartela.marca }]}><Texto variante="legenda" peso="500" tom="sobreMarca" numberOfLines={1}>{item.rotulo}</Texto></Anima> : null}
        </View>
      )}
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  botao: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  bolinha: { position: 'absolute', right: 10, top: 9, width: 12, height: 12, borderRadius: 6, borderWidth: 2, backgroundColor: '#f04e23' },
  balao: { position: 'absolute', bottom: 64, minWidth: 64, alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14 },
});
