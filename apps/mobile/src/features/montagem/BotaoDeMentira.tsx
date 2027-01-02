/** Na prévia, o botão do público aparece mas não toca: quem organiza está só olhando. */
import { View } from 'react-native';
import { Texto } from '@acessa-evento/ui';

export const BotaoDeMentira = ({ texto }: { readonly texto: string }) => (
  <View accessible accessibilityLabel={`Aqui o público vê o botão: ${texto}`} className="h-[58px] justify-center self-center rounded-pilula bg-marca px-8 shadow-flutuante"><Texto variante="subtitulo" tom="sobreMarca">{texto}</Texto></View>
);
