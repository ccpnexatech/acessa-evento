/** Abertura das boas-vindas: a promessa do app e três jeitos de seguir. */
import { View, useWindowDimensions } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { Botao, Paragrafo, Tela, Texto } from '@acessa-evento/ui';
import { Xilo } from '../../shared/xilo/Xilo';

interface Props {
  readonly onComecar: () => void;
  readonly onEntrar: () => void;
  readonly onExplorar: () => void;
}

export function EtapaOi({ onComecar, onEntrar, onExplorar }: Props) {
  const { width } = useWindowDimensions();
  const rodape = (
    <>
      <Botao rotulo="Começar" icone="seguir" onPress={onComecar} />
      <Botao variante="secundario" rotulo="Entrar ou criar conta" onPress={onEntrar} />
      <Botao variante="texto" rotulo="Ver eventos sem entrar" onPress={onExplorar} />
    </>
  );
  return (
    <Tela titulo="Acessa Evento" rodape={rodape}>
      <View className="items-center"><Xilo nome="boasVindas" largura={Math.min(width - espaco['4'] * 2, 300)} /></View>
      <Texto variante="display">Evento bom é evento em que todo mundo chega.</Texto>
      <Paragrafo>Ache shows, cursos, feiras e congressos que dizem antes que acessibilidade oferecem. Seu ingresso funciona sem internet.</Paragrafo>
      <Paragrafo secundario>Em 4 passos rápidos, o app fica do seu jeito. Dá para mudar tudo depois, no Perfil.</Paragrafo>
    </Tela>
  );
}
