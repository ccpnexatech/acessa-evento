/** Credenciais em pilha no celular e em duas colunas no dobrável aberto ou no tablet (ADR 0048). */
import { View, useWindowDimensions } from 'react-native';
import { useFaixa } from '@acessa-evento/ui';
import { CartaoDaCredencial } from './CartaoDaCredencial';
import { ladoDoQr } from './credenciais';
import type { MinhaCredencial } from './modelo';

export function GradeDeCredenciais({ credenciais }: { readonly credenciais: readonly MinhaCredencial[] }) {
  const { width } = useWindowDimensions();
  const colunas = useFaixa() === 'compacta' ? 1 : 2;
  const lado = ladoDoQr(width, colunas);
  if (colunas === 1) {
    return <View testID="grade-credenciais" className="gap-4">{credenciais.map((credencial) => <CartaoDaCredencial key={credencial.id} credencial={credencial} ladoDoQr={lado} />)}</View>;
  }
  return (
    <View testID="grade-credenciais" className="flex-row flex-wrap gap-4">
      {credenciais.map((credencial) => (
        <View key={credencial.id} className="grow basis-[45%]"><CartaoDaCredencial credencial={credencial} ladoDoQr={lado} /></View>
      ))}
    </View>
  );
}
