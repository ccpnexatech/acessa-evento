/** Carrega o evento para qualquer tela da condução e cuida de carregando, erro e falta de permissão. */
import type { ReactNode } from 'react';
import { Carregando, EstadoTela, Tela } from '@acessa-evento/ui';
import { useCarga } from '../../shared/hooks/useCarga';
import type { ApiConducao } from './api';
import { podeConduzir } from './modelo';
import type { EventoConduzido } from './modelo';

interface Props {
  readonly slug: string;
  readonly api: Pick<ApiConducao, 'evento'>;
  readonly onVoltar: () => void;
  readonly children: (evento: EventoConduzido, recarregar: () => void) => ReactNode;
}

export function CargaDoEvento({ slug, api, onVoltar, children }: Props) {
  const { dados: evento, carregando, erro, recarregar } = useCarga(() => api.evento(slug), [api, slug]);
  if (evento && podeConduzir(evento)) return children(evento, recarregar);
  return (
    <Tela titulo={carregando ? 'Carregando' : 'Evento'} voltar={onVoltar}>
      {carregando ? <Carregando rotulo="Carregando o evento" /> : null}
      {erro ? <EstadoTela tipo="erro" titulo="Não deu para abrir o evento" texto={erro} rotuloAcao="Tentar de novo" onAcao={recarregar} /> : null}
      {evento ? <EstadoTela tipo="semPermissao" titulo="Só a administração do evento abre esta parte" /> : null}
    </Tela>
  );
}
