/** Passo 1: alto contraste, com um cartão de exemplo que muda na hora. */
import { View } from 'react-native';
import { Aviso, Bloco, OpcaoRadio, Secao, Texto, useTema } from '@acessa-evento/ui';
import { ExemploDeCartao } from './ExemploDeCartao';
import { MolduraDoPasso } from './MolduraDoPasso';
import type { PropsPasso } from './MolduraDoPasso';
import { OPCOES_CONTRASTE } from '../../shared/preferencias/opcoes';

export function EtapaVer(props: PropsPasso) {
  const { contraste, definirContraste } = useTema();
  return (
    <MolduraDoPasso {...props} titulo="Como você prefere ver">
      <Secao titulo="Alto contraste">
        <View accessibilityRole="radiogroup" accessibilityLabel="Alto contraste" >
          <Bloco>{OPCOES_CONTRASTE.map((opcao) => (
            <OpcaoRadio key={opcao.valor} rotulo={opcao.rotulo} dica={opcao.dica} marcado={opcao.valor === contraste} onPress={() => definirContraste(opcao.valor)} />
          ))}</Bloco>
        </View>
      </Secao>
      <Secao titulo="Assim fica"><ExemploDeCartao /></Secao>
      <Aviso titulo="O tamanho do texto segue o do seu celular.">
        <Texto>Para letras maiores, aumente nos ajustes de acessibilidade do celular. O app acompanha sem cortar nada.</Texto>
      </Aviso>
    </MolduraDoPasso>
  );
}
