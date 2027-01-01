/** Letra e contraste (ADR 0058): um exemplo no alto muda na hora, e a escolha vale para o app inteiro. */
import { View } from 'react-native';
import { Bloco, Botao, EscolhaDaLetra, Interruptor, Secao, Tela, Texto, useTema } from '@acessa-evento/ui';

export function TelaLetraContraste({ onVoltar }: { readonly onVoltar: () => void }) {
  const { modo, definirContraste, reduzirMovimento, definirMenosMovimento, vibracaoLigada, definirVibracao } = useTema();
  return (
    <Tela titulo="Letra e contraste" voltar={onVoltar}>
      <View className="justify-between gap-10 rounded-bloco bg-superficie p-[22px]" accessible accessibilityLabel="Exemplo de como o app fica">
        <View><Texto variante="display">Abre às 8h</Texto><Texto variante="corpoGrande" tom="suave">Portão B, sem degraus</Texto></View>
        <View pointerEvents="none"><Botao rotulo="Como chegar" onPress={() => undefined} /></View>
      </View>
      <Secao titulo="Tamanho da letra">
        <EscolhaDaLetra />
      </Secao>
      <Bloco>
        <Interruptor rotulo="Contraste alto" ligado={modo === 'alto-contraste'} onMudar={(ligado) => definirContraste(ligado ? 'ligado' : 'desligado')} />
        <Interruptor rotulo="Menos movimento" ligado={reduzirMovimento} onMudar={definirMenosMovimento} />
        <Interruptor rotulo="Vibrar de leve ao tocar" ligado={vibracaoLigada} onMudar={definirVibracao} />
      </Bloco>
      <Texto variante="legenda" tom="suave" className="px-1.5">Vale para o app inteiro. Se o seu celular já usa letra grande, o Picote acompanha.</Texto>
    </Tela>
  );
}
