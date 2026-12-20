/** Contraste e vibração, com atalho para rever as boas-vindas. */
import { View } from 'react-native';
import { CaixaMarcar, Linha, OpcaoRadio, Secao, Texto, useTema } from '@acessa-evento/ui';
import { OPCOES_CONTRASTE } from '../../shared/preferencias/opcoes';

export function PreferenciasDoPerfil({ onBoasVindas }: { readonly onBoasVindas?: () => void }) {
  const { contraste, definirContraste, vibracaoLigada, definirVibracao } = useTema();
  return (
    <Secao titulo="Preferências">
      <Texto variante="subtitulo" accessibilityRole="header">Alto contraste</Texto>
      <View accessibilityRole="radiogroup" accessibilityLabel="Alto contraste" className="gap-2">
        {OPCOES_CONTRASTE.map((opcao) => (
          <OpcaoRadio key={opcao.valor} rotulo={opcao.rotulo} dica={opcao.dica} marcado={opcao.valor === contraste} onPress={() => definirContraste(opcao.valor)} />
        ))}
      </View>
      <CaixaMarcar rotulo="Vibrar de leve ao tocar" dica="A vibração sempre vem junto de um aviso na tela." marcado={vibracaoLigada} onMudar={definirVibracao} />
      {onBoasVindas ? <Linha icone="ajustes" titulo="Rever as boas-vindas" descricao="Contraste, vibração e o que te interessa" onPress={onBoasVindas} /> : null}
    </Secao>
  );
}
