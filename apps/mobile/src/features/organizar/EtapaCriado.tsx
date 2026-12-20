/** Fim de "Montar meu evento": o evento nasce em rascunho, só a equipe vê. */
import { View } from 'react-native';
import { Aviso, Botao, Tela, Texto } from '@acessa-evento/ui';
import { Xilo } from '../../shared/xilo/Xilo';

export function EtapaCriado({ nome, onAbrirPainel, onConcluir }: { readonly nome: string; readonly onAbrirPainel: () => void; readonly onConcluir: () => void }) {
  const rodape = (
    <>
      <Botao rotulo="Abrir o painel do evento" icone="seguir" onPress={onAbrirPainel} />
      <Botao variante="texto" rotulo="Agora não" onPress={onConcluir} />
    </>
  );
  return (
    <Tela titulo="Evento criado" rodape={rodape}>
      <View className="items-center"><Xilo nome="tudoPronto" largura={180} /></View>
      <Texto variante="titulo">{nome}</Texto>
      <Aviso titulo="Está em rascunho: só a sua equipe vê.">
        <Texto>Quando quiser, cadastre os ingressos, a programação e a equipe, e publique. Até lá, ninguém se inscreve.</Texto>
      </Aviso>
    </Tela>
  );
}
