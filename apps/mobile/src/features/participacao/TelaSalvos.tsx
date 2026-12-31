/** Os eventos que a pessoa salvou, cada um com o seu ingresso desenhado. */
import { Bilhete, Botao, Carregando, EstadoTela, Tela, Tocavel } from '@acessa-evento/ui';
import { bilheteDoEvento, fraseDoEvento } from '../../shared/evento/bilhete';
import type { EventoDesenhavel } from '../../shared/evento/bilhete';
import { useCarga } from '../../shared/hooks/useCarga';

export type EventoSalvo = EventoDesenhavel & { readonly slug: string };

interface Props {
  readonly carregarSalvos: () => Promise<readonly EventoSalvo[]>;
  readonly onAbrir: (slug: string) => void;
  readonly onVerEventos: () => void;
  readonly onVoltar: () => void;
}

export function TelaSalvos({ carregarSalvos, onAbrir, onVerEventos, onVoltar }: Props) {
  const { dados: eventos, carregando, erro, recarregar } = useCarga(carregarSalvos, [carregarSalvos]);
  return (
    <Tela titulo="Salvos" voltar={onVoltar}>
      {carregando && !eventos ? <Carregando rotulo="Carregando os salvos" /> : null}
      {erro ? <EstadoTela tipo="erro" titulo="Não deu para carregar" texto={erro} rotuloAcao="Tentar de novo" onAcao={recarregar} /> : null}
      {eventos?.length === 0 ? (
        <>
          <EstadoTela tipo="vazio" titulo="Nada salvo ainda" texto="Na página de um evento, toque em Salvar para achar de novo aqui." />
          <Botao rotulo="Ver eventos" onPress={onVerEventos} />
        </>
      ) : null}
      {eventos?.map((evento) => (
        <Tocavel key={evento.slug} accessibilityRole="button" accessibilityLabel={fraseDoEvento(evento)} accessibilityHint="Abre a página do evento" onPress={() => onAbrir(evento.slug)}>
          <Bilhete {...bilheteDoEvento(evento)} />
        </Tocavel>
      ))}
    </Tela>
  );
}
