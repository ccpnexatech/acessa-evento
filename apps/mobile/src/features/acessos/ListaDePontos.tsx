/** Os pontos de leitura do evento, para dizer onde este celular está. */
import { View } from 'react-native';
import { Bloco, OpcaoRadio, Paragrafo, Texto } from '@acessa-evento/ui';
import { useLeitor } from './ProvedorLeitor';
import { descricaoDoPonto } from './pontos';

export function ListaDePontos({ onEscolher }: { readonly onEscolher: () => void }) {
  const { pacote, ponto: escolhido, escolherPonto } = useLeitor();
  if (!pacote) return null;
  return (
    <View className="gap-2">
      <Texto variante="titulo" accessibilityRole="header">Em que ponto este celular está?</Texto>
      {pacote.pontos.length === 0 ? <Paragrafo>Nenhum ponto de leitura foi criado. Peça à organização para criar um em "Pontos de leitura".</Paragrafo> : null}
      <View accessibilityRole="radiogroup" >
        <Bloco>{pacote.pontos.map((ponto) => (
          <OpcaoRadio key={ponto.id} rotulo={ponto.nome} dica={descricaoDoPonto(ponto, pacote.zonas)} marcado={escolhido?.id === ponto.id} onPress={() => { onEscolher(); escolherPonto(ponto.id); }} />
        ))}</Bloco>
      </View>
      {!escolhido && pacote.pontos.length > 0 ? <Paragrafo secundario>Escolha o ponto para começar a ler.</Paragrafo> : null}
    </View>
  );
}
