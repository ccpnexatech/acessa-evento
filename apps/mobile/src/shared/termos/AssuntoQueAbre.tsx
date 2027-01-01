/** Uma linha com um assunto: tocar mostra ou esconde o texto embaixo dela. Serve aos termos e às dúvidas da Ajuda. */
import { useState } from 'react';
import { View } from 'react-native';
import { Icone, Texto, Tocavel, useTema } from '@acessa-evento/ui';

export function AssuntoQueAbre({ titulo, paragrafos }: { readonly titulo: string; readonly paragrafos: readonly string[] }) {
  const [aberto, setAberto] = useState(false);
  const { cartela } = useTema();
  return (
    <View>
      <Tocavel accessibilityRole="button" accessibilityLabel={titulo} accessibilityState={{ expanded: aberto }} onPress={() => setAberto(!aberto)}>
        <View className="min-h-16 flex-row items-center justify-between gap-[14px] py-3 pl-5 pr-4">
          <View className="flex-1"><Texto variante="corpoForte">{titulo}</Texto></View>
          <Icone nome={aberto ? 'recolher' : 'abrir'} tamanho={18} traco={2} cor={cartela.texto} />
        </View>
      </Tocavel>
      {aberto ? <View className="gap-4 pb-5 pl-5 pr-7">{paragrafos.map((paragrafo) => <Texto key={paragrafo} tom="suave">{paragrafo}</Texto>)}</View> : null}
    </View>
  );
}
