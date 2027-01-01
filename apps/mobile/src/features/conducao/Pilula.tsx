/** Uma situação curta no canto do topo: "Só você vê", "312 ingressos". */
import { View } from 'react-native';
import { Texto } from '@acessa-evento/ui';

export const Pilula = ({ texto }: { readonly texto: string }) => (
  <View className="h-10 justify-center rounded-pilula bg-superficie px-[18px]"><Texto variante="legenda" peso="500">{texto}</Texto></View>
);
