/** A conversa de quem está no evento com a equipe. A primeira mensagem é do app, para a pessoa saber que alguém lê. */
import { Botao, PaginaDeConversa } from '@acessa-evento/ui';
import type { Chamado } from './useChamado';

const PRONTAS = ['Onde tem água?', 'Preciso de um lugar calmo', 'A minha sala mudou?'];
const OI = { id: 'oi', texto: 'Oi! Quem é da equipe lê aqui. Do que você precisa?', minha: false };

export function ConversaComAEquipe({ evento, chamado, onChamar, onVoltar }: { readonly evento: string; readonly chamado: Chamado; readonly onChamar: () => void; readonly onVoltar: () => void }) {
  const { mensagens, enviando, erro, escrever } = chamado;
  return (
    <PaginaDeConversa titulo="Equipe" detalhe={evento} voltar={onVoltar} prontas={mensagens.length ? [] : PRONTAS} erro={erro} mandando={enviando} aoMandar={escrever}
      mensagens={[OI, ...mensagens.map(({ id, texto, daEquipe }) => ({ id, texto, minha: !daEquipe }))]}
      passo={mensagens.length ? <Botao rotulo="Venha até mim" onPress={onChamar} /> : null} />
  );
}
