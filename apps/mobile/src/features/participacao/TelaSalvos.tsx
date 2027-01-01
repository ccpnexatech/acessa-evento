/** Os eventos que a pessoa salvou, cada um com o seu ingresso desenhado. */
import { useState } from 'react';
import { Botao, Carregando, EstadoTela, MensagemErro, Tela } from '@acessa-evento/ui';
import { hojeEmFortaleza } from '../../shared/evento/bilhete';
import { useCarga } from '../../shared/hooks/useCarga';
import { useEnvio } from '../../shared/hooks/useEnvio';
import { EventoGuardado } from './EventoGuardado';
import type { EventoSalvo } from './EventoGuardado';

interface Props {
  readonly carregarSalvos: () => Promise<readonly EventoSalvo[]>;
  readonly onTirar: (slug: string) => Promise<void>;
  readonly onAbrir: (slug: string) => void;
  readonly onVerEventos: () => void;
  readonly onVoltar: () => void;
  readonly hoje?: string;
}

export function TelaSalvos({ carregarSalvos, onTirar, onAbrir, onVerEventos, onVoltar, hoje = hojeEmFortaleza() }: Props) {
  const { dados, carregando, erro, recarregar } = useCarga(carregarSalvos, [carregarSalvos]);
  const [tirados, setTirados] = useState<readonly string[]>([]);
  const envio = useEnvio();
  const eventos = dados?.filter((evento) => !tirados.includes(evento.slug));
  const tirar = (slug: string) => {
    // Some na hora; se o servidor recusar, volta para a lista.
    setTirados((antes) => [...antes, slug]);
    void envio.enviar(() => onTirar(slug), () => setTirados((antes) => antes.filter((outro) => outro !== slug)));
  };
  return (
    <Tela titulo="Salvos" voltar={onVoltar}>
      {carregando && !dados ? <Carregando rotulo="Carregando os salvos" /> : null}
      {erro ? <EstadoTela tipo="erro" titulo="Não deu para carregar" texto={erro} rotuloAcao="Tentar de novo" onAcao={recarregar} /> : null}
      <MensagemErro texto={envio.erro} />
      {eventos?.length === 0 ? (
        <>
          <EstadoTela tipo="vazio" titulo="Nada salvo ainda" texto="Na página de um evento, toque em Salvar para achar de novo aqui." />
          <Botao rotulo="Ver eventos" onPress={onVerEventos} />
        </>
      ) : null}
      {eventos?.map((evento) => <EventoGuardado key={evento.slug} evento={evento} hoje={hoje} onAbrir={() => onAbrir(evento.slug)} onTirar={() => tirar(evento.slug)} />)}
    </Tela>
  );
}
