/** Peça que muda o próprio evento (idade, certificado, texto, arte): abre preenchida e volta ao salvar. */
import type { ApiConducao, Valores } from './api';
import { FormularioDaPeca } from './FormularioDaPeca';
import type { EventoConduzido } from './modelo';
import type { Peca } from './pecas';

interface Props {
  readonly peca: Peca;
  readonly evento: EventoConduzido;
  readonly api: Pick<ApiConducao, 'alterar'>;
  readonly onMudou: () => void;
  readonly onVoltar: () => void;
}

const semOpcoes = async () => [];

export function AjusteDoEvento({ peca, evento, api, onMudou, onVoltar }: Props) {
  const salvar = async (valores: Valores) => { await api.alterar(evento.slug, valores); onMudou(); onVoltar(); };
  return <FormularioDaPeca peca={peca} nomeDoEvento={evento.nome} origem={evento as unknown as Valores} opcoesDe={semOpcoes} onSalvar={salvar} onVoltar={onVoltar} />;
}
