/**
 * "Seu ingresso" no topo da Agenda (feature 03, "Valor em 3 segundos"), como
 * no design: cartão escuro com o botão "Mostrar QR" na cor de destaque. Com
 * fonte grande, o botão desce para baixo do texto em vez de partir palavras (AC2).
 */
import { View } from 'react-native';
import { Icone, Texto, Tocavel, useTema } from '@acessa-evento/ui';
import type { Ingresso } from './modelo';

interface Props {
  readonly ingresso: Ingresso;
  readonly onMostrar: () => void;
}

export function AtalhoIngresso({ ingresso, onMostrar }: Props) {
  const { cartela } = useTema();
  return (
    <View className="flex-row flex-wrap items-center gap-3 rounded-bloco bg-texto py-3.5 pl-5 pr-3.5">
      <View className="min-w-40 flex-1 gap-0.5">
        <Texto variante="rotulo" tom="fundo">Seu ingresso</Texto>
        <Texto variante="corpoForte" tom="fundo">{ingresso.tipo}</Texto>
        <Texto variante="legenda" tom="fundo">{ingresso.checkin ? 'Check-in feito' : 'Funciona sem internet'}</Texto>
      </View>
      <Tocavel accessibilityRole="button" accessibilityLabel="Mostrar QR" vibracao="leve" onPress={onMostrar}>
        <View className="h-12 flex-row items-center gap-2 rounded-pilula bg-destaque px-4">
          <Icone nome="leitor" cor={cartela.sobreDestaque} tamanho={20} />
          <Texto variante="corpoForte" tom="sobreDestaque">Mostrar QR</Texto>
        </View>
      </Tocavel>
    </View>
  );
}
