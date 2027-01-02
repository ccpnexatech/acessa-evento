/** O nome e o lugar fora do desenho, para quem usa letra maior que a que cabe na arte do ingresso. */
import { useWindowDimensions, View } from 'react-native';
import { Texto, useTema } from '@acessa-evento/ui';

const CABE_NA_ARTE = 1.2;

export function NomePorExtenso({ nome, local }: { readonly nome: string; readonly local: string }) {
  const { fontScale } = useWindowDimensions();
  const { letra } = useTema();
  if (letra !== 'muitoGrande' && fontScale <= CABE_NA_ARTE) return null;
  return <View className="gap-1 px-5 pb-1 pt-4"><Texto variante="titulo">{nome}</Texto><Texto tom="suave">{local}</Texto></View>;
}
