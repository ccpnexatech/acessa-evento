/** Escolhe a tela de dentro do painel pelo nome da rota. Nome desconhecido volta para as peças. */
import { AjusteDoEvento } from './AjusteDoEvento';
import type { ApiConducao } from './api';
import type { EventoConduzido } from './modelo';
import { pecaPorId } from './pecas';
import { TelaAvisar } from './TelaAvisar';
import { TelaMudar } from './TelaMudar';
import { TelaNumeros } from './TelaNumeros';
import { TelaPeca } from './TelaPeca';
import { TelaPecas } from './TelaPecas';
import { TelaQuemVai } from './TelaQuemVai';

interface Props {
  readonly tela: string;
  readonly evento: EventoConduzido;
  readonly api: ApiConducao;
  readonly onMudou: () => void;
  readonly onIr: (tela: string) => void;
  readonly onCompartilhar: () => void;
  readonly onVoltar: () => void;
}

export function TelaDaConducao({ tela, evento, api, onMudou, onIr, onCompartilhar, onVoltar }: Props) {
  if (tela === 'pessoas') return <TelaQuemVai slug={evento.slug} api={api} onVoltar={onVoltar} />;
  if (tela === 'numeros') return <TelaNumeros evento={evento} api={api} onCompartilhar={onCompartilhar} onVoltar={onVoltar} />;
  if (tela === 'mudar') return <TelaMudar evento={evento} api={api} onMudou={onMudou} onVoltar={onVoltar} />;
  if (tela === 'avisos') return <TelaAvisar evento={evento} api={api} onVoltar={onVoltar} />;
  const peca = pecaPorId(tela);
  if (!peca) return <TelaPecas onAbrir={onIr} onVoltar={onVoltar} />;
  if (!peca.lista) return <AjusteDoEvento peca={peca} evento={evento} api={api} onMudou={onMudou} onVoltar={onVoltar} />;
  return <TelaPeca peca={{ ...peca, lista: peca.lista }} evento={evento} api={api} onVoltar={onVoltar} />;
}
