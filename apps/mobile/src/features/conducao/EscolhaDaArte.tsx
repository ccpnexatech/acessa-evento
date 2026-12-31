/** As artes do ingresso, cada uma já com o nome do evento. */
import { View } from 'react-native';
import { Bilhete, NOMES_DAS_ARTES, Selo, Tocavel } from '@acessa-evento/ui';
import type { NomeDaArte } from '@acessa-evento/ui';

const NOME_DA_ARTE: Readonly<Record<NomeDaArte, string>> = {
  libras: 'Mãos', cinema: 'Cinema', feira: 'Barraca', pixel: 'Pixel', cordel: 'Cordel', corrida: 'Pista', forro: 'Sanfona', arcos: 'Arcos',
  livros: 'Livros', conversa: 'Conversa', quadros: 'Quadros', barras: 'Som', bola: 'Bola', aneis: 'Ondas',
};

export function EscolhaDaArte({ escolhida, nome, onEscolher }: { readonly escolhida: string; readonly nome: string; readonly onEscolher: (arte: string) => void }) {
  return (
    <View className="gap-4" accessibilityRole="radiogroup" accessibilityLabel="Arte">
      {NOMES_DAS_ARTES.map((arte) => (
        <Tocavel key={arte} accessibilityRole="radio" accessibilityLabel={NOME_DA_ARTE[arte]} accessibilityState={{ checked: arte === escolhida }} vibracao="selecao" onPress={() => onEscolher(arte)}>
          <View className={`gap-2 rounded-cartao p-1 ${arte === escolhida ? 'border-2 border-marca' : ''}`}>
            <Bilhete nome={nome} onde={NOME_DA_ARTE[arte]} arte={arte} canhoto="24" detalhe="de jan" />
            {arte === escolhida ? <Selo rotulo="Escolhida" icone="certo" /> : null}
          </View>
        </Tocavel>
      ))}
    </View>
  );
}
