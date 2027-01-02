/** As artes do ingresso lado a lado, para trocar a cara do evento com um toque. */
import { Image, StyleSheet, View } from 'react-native';
import { ARTES, NOMES_DAS_ARTES } from '../../artes/artes.ts';
import type { NomeDaArte } from '../../artes/artes.ts';
import { useTema } from '../../tema/contexto.ts';
import { Tocavel } from '../base/Tocavel.tsx';

const NOMES: Readonly<Record<NomeDaArte, string>> = {
  libras: 'Mãos em Libras', cinema: 'Cinema', feira: 'Barraca de feira', pixel: 'Jogo em pixel', cordel: 'Cordel', corrida: 'Corrida', forro: 'Forró', arcos: 'Arcos',
  livros: 'Livros', conversa: 'Conversa', quadros: 'Quadros', barras: 'Barras de som', bola: 'Bola', aneis: 'Anéis',
};

export function GaleriaDeArtes({ escolhida, aoEscolher }: { readonly escolhida: NomeDaArte | null; readonly aoEscolher: (arte: NomeDaArte) => void }) {
  const { cartela } = useTema();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Artes" style={estilos.grade}>
      {NOMES_DAS_ARTES.map((nome) => {
        const marcada = nome === escolhida;
        return (
          <View key={nome} style={[estilos.casa, { borderColor: marcada ? cartela.texto : 'transparent' }]}>
            <Tocavel accessibilityRole="radio" accessibilityLabel={NOMES[nome]} accessibilityState={{ checked: marcada }} vibracao="selecao" onPress={() => aoEscolher(nome)} style={[estilos.arte, { backgroundColor: ARTES[nome].fundo }]}>
              <View style={estilos.desenho}><Image source={ARTES[nome].imagem} resizeMode="cover" accessible={false} style={estilos.imagem} /></View>
            </Tocavel>
          </View>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  grade: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 4, marginHorizontal: -6 },
  casa: { width: '49.2%', borderRadius: 28, borderWidth: 3, padding: 3 },
  arte: { height: 104, borderRadius: 22, overflow: 'hidden' },
  /** A imagem tem também o pedaço atrás do canhoto; ele fica para fora. */
  desenho: { position: 'absolute', left: 0, bottom: 0, width: '139%', aspectRatio: 342 / 164 },
  imagem: { width: '100%', height: '100%' },
});
