/** O lado da equipe nos chamados: a lista, a conversa e a página de quem está indo. */
import { useState } from 'react';
import type { ApiChamados } from '../../shared/chamados/api';
import type { ChamadoDaEquipe } from '../../shared/chamados/tipos';
import { IndoAtePessoa } from './IndoAtePessoa';
import { RespostaDaEquipe } from './RespostaDaEquipe';
import { TelaChamados } from './TelaChamados';
import type { ChamadosDoEvento } from './useChamadosDoEvento';

interface Props { readonly api: ApiChamados; readonly fila: ChamadosDoEvento; readonly agora: number; readonly onSair: () => void; readonly aoOcupar: (ocupada: boolean) => void }

export function FluxoChamados({ api, fila, agora, onSair, aoOcupar }: Props) {
  const [conversa, setConversa] = useState<ChamadoDaEquipe | null>(null);
  const abrir = (chamado: ChamadoDaEquipe | null) => { setConversa(chamado); aoOcupar(Boolean(chamado)); if (!chamado) fila.buscar(); };
  const indo = fila.chamados.find((chamado) => chamado.souEu);
  if (conversa) return <RespostaDaEquipe api={api} chamado={conversa} onVoltar={() => abrir(null)} />;
  if (indo) return <IndoAtePessoa chamado={indo} onAchei={() => void fila.atender(indo.id, 'achei')} onPassar={() => void fila.atender(indo.id, 'passar')} />;
  return <TelaChamados fila={fila} agora={agora} onResponder={abrir} onSair={onSair} />;
}
