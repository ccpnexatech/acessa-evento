/**
 * Abas em pílula (os dias da Agenda no design): a escolhida é cheia na cor
 * da marca, as outras são brancas com sombra leve. Com muitas opções, a
 * fileira rola para o lado.
 */
import { ScrollView, View } from 'react-native';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

export interface OpcaoDaAba {
  readonly valor: string;
  readonly rotulo: string;
}

interface Props {
  readonly rotulo: string;
  readonly opcoes: readonly OpcaoDaAba[];
  readonly escolhida: string;
  readonly aoEscolher: (valor: string) => void;
}

export function AbasEmPilula({ rotulo, opcoes, escolhida, aoEscolher }: Props) {
  return (
    <View accessibilityRole="tablist" accessibilityLabel={rotulo} className="-mx-4">
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-2 px-4 py-1">
        {opcoes.map((opcao) => {
          const ativa = opcao.valor === escolhida;
          return (
            <Tocavel key={opcao.valor} accessibilityRole="tab" accessibilityLabel={opcao.rotulo} accessibilityState={{ selected: ativa }} vibracao="selecao" onPress={() => aoEscolher(opcao.valor)}>
              <View className={`h-12 justify-center rounded-pilula px-5 shadow-suave ${ativa ? 'bg-marca' : 'bg-superficie'}`}>
                <Texto variante="rotulo" tom={ativa ? 'sobreMarca' : 'texto'}>{opcao.rotulo}</Texto>
              </View>
            </Tocavel>
          );
        })}
        </View>
      </ScrollView>
    </View>
  );
}
