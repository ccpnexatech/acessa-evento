/** Ajuda e atalhos: assistente, áreas da equipe, credenciamento e eventos. Só o que a conta pode usar. */
import { Bloco, Linha, Secao } from '@acessa-evento/ui';

export interface Atalhos {
  readonly onAssistente?: () => void;
  readonly onAreas?: () => void;
  readonly onCredenciamento?: () => void;
  readonly onVerEventos?: () => void;
}

export function AtalhosDoPerfil({ onAssistente, onAreas, onCredenciamento, onVerEventos }: Atalhos) {
  if (!onAssistente && !onAreas && !onCredenciamento && !onVerEventos) return null;
  return (
    <Secao titulo="Ajuda e atalhos">
      <Bloco>
        {onAssistente ? <Linha icone="ajuda" titulo="Assistente do evento" descricao="Tire dúvidas de acessibilidade sem fila" onPress={onAssistente} /> : null}
        {onAreas ? <Linha icone="equipe" titulo="Minhas áreas" descricao="Equipe, expositor e credenciais" onPress={onAreas} /> : null}
        {onCredenciamento ? <Linha icone="leitor" titulo="Credenciamento" descricao="Ler QR e liberar a entrada" onPress={onCredenciamento} /> : null}
        {onVerEventos ? <Linha icone="agenda" titulo="Ver eventos e inscrições" onPress={onVerEventos} /> : null}
      </Bloco>
    </Secao>
  );
}
