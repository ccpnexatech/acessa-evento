/** O que se cuida depois de aberto: quem vai, avisar o público, adiar ou cancelar. */
import type { ApiConducao } from './api';
import type { EventoCuidado } from './modelo';
import { TelaAvisar } from './TelaAvisar';
import { TelaMudar } from './TelaMudar';
import { TelaQuemVai } from './TelaQuemVai';

interface Props {
  readonly tela: string;
  readonly evento: EventoCuidado;
  readonly api: ApiConducao;
  readonly onMudou: () => void;
  readonly onMeusEventos: () => void;
  readonly onVoltar: () => void;
}

export function TelaDaConducao({ tela, evento, api, onMudou, onMeusEventos, onVoltar }: Props) {
  if (tela === 'mudar') return <TelaMudar evento={evento} api={api} onMudou={onMudou} onMeusEventos={onMeusEventos} onVoltar={onVoltar} />;
  if (tela === 'avisos') return <TelaAvisar evento={evento} api={api} onVoltar={onVoltar} />;
  return <TelaQuemVai slug={evento.slug} api={api} onVoltar={onVoltar} />;
}
