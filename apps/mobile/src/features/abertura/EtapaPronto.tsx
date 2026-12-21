/** Fim das boas-vindas: o resumo do que a pessoa escolheu e para onde ir. */
import { View } from 'react-native';
import { Botao, Paragrafo, Secao, Tela, Texto, useTema } from '@acessa-evento/ui';
import { resumoDosInteresses } from './modelo';
import { nomeDoContraste } from '../../shared/preferencias/opcoes';
import type { Interesses } from '../../shared/vitrine/interesses';
import { Xilo } from '../../shared/xilo/Xilo';

interface Props {
  readonly interesses: Interesses;
  readonly rever: boolean;
  readonly onEntrar: () => void;
  readonly onExplorar: () => void;
}

export function EtapaPronto({ interesses, rever, onEntrar, onExplorar }: Props) {
  const { contraste, vibracaoLigada } = useTema();
  const rodape = rever ? <Botao rotulo="Concluir" icone="certo" onPress={onEntrar} /> : (
    <>
      <Botao rotulo="Explorar eventos" icone="explorar" onPress={onExplorar} />
      <Botao variante="secundario" rotulo="Entrar ou criar conta" onPress={onEntrar} />
    </>
  );
  return (
    <Tela titulo="Tudo pronto" rodape={rodape}>
      <View className="items-center"><Xilo nome="tudoPronto" largura={180} /></View>
      <Secao titulo="Do seu jeito">
        <Texto>{`Alto contraste: ${nomeDoContraste(contraste).toLowerCase()}`}</Texto>
        <Texto>{`Vibração: ${vibracaoLigada ? 'ligada' : 'desligada'}`}</Texto>
        <Texto>{resumoDosInteresses(interesses.recursos.length + interesses.tipos.length)}</Texto>
      </Secao>
      <Paragrafo secundario>Para mudar, abra o Perfil quando quiser.</Paragrafo>
    </Tela>
  );
}
