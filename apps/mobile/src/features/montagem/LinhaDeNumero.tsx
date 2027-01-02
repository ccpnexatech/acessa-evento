/** Um nome à esquerda e o valor à direita, lidos de uma vez. */
import { View } from 'react-native';
import { Texto } from '@acessa-evento/ui';

export const LinhaDeNumero = ({ nome, valor }: { readonly nome: string; readonly valor: string }) => (
  <View accessible className="min-h-[60px] flex-row items-center justify-between gap-3 px-5 py-2"><View className="flex-1"><Texto variante="corpoGrande">{nome}</Texto></View><Texto variante="subtitulo">{valor}</Texto></View>
);
