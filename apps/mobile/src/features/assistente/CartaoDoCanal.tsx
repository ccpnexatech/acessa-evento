/** Um jeito de falar com a organização: nome, contato e o botão que abre o app certo. */
import { View } from 'react-native';
import { Botao, Texto } from '@acessa-evento/ui';
import { nomeDoBotaoDoCanal } from './canais';
import { linkCanal } from './modelo';
import type { Canal } from './modelo';

export function CartaoDoCanal({ canal, abrirLink }: { readonly canal: Canal; readonly abrirLink: (url: string) => void }) {
  const link = linkCanal(canal);
  return (
    <View className="gap-2 rounded-cartao bg-superficie p-4 shadow-suave">
      <Texto variante="subtitulo">{canal.rotulo}</Texto>
      <Texto variante="corpoGrande" tom="suave">{canal.valor}</Texto>
      {link ? <Botao variante="secundario" icone="abrirFora" rotulo={nomeDoBotaoDoCanal(canal)} onPress={() => abrirLink(link)} /> : null}
    </View>
  );
}
