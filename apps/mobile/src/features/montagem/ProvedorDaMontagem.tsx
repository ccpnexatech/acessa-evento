/** O evento que está sendo montado, para todas as telas de dentro dele: uma só busca, e o que muda numa tela já aparece na outra. */
import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { Carregando, EstadoTela, Tela } from '@acessa-evento/ui';
import { hojeEmFortaleza } from '../../shared/evento/bilhete';
import type { ApiDaMontagem } from './api';
import type { EventoMontado } from './modelo';
import { useEstadoDaMontagem } from './useEstadoDaMontagem';
import { useGuiasVistos } from './useGuiasVistos';
import type { Cofre } from '../../shared/armazenamento/cofre';

type Estado = ReturnType<typeof useEstadoDaMontagem>;
export interface Montagem extends Omit<Estado, 'evento'> {
  readonly evento: EventoMontado;
  readonly api: ApiDaMontagem;
  readonly hoje: string;
  readonly guias: ReturnType<typeof useGuiasVistos>;
}

const Contexto = createContext<Montagem | null>(null);

interface Props {
  readonly api: ApiDaMontagem;
  readonly slug: string;
  readonly cofre: Cofre;
  readonly onVoltar: () => void;
  readonly hoje?: string;
  readonly children: ReactNode;
}

export function ProvedorDaMontagem({ api, slug, cofre, onVoltar, hoje = hojeEmFortaleza(), children }: Props) {
  const { evento, ...estado } = useEstadoDaMontagem(api, slug);
  const guias = useGuiasVistos(cofre);
  const podeMontar = evento?.papeis.some((papel) => papel === 'dono' || papel === 'admin');
  if (evento && podeMontar) return <Contexto.Provider value={{ ...estado, evento, api, hoje, guias }}>{children}</Contexto.Provider>;
  return (
    <Tela titulo={estado.falha || evento ? 'Evento' : 'Carregando'} voltar={onVoltar}>
      {estado.falha ? <EstadoTela tipo="erro" titulo="Não deu para abrir o evento" texto={estado.falha} rotuloAcao="Tentar de novo" onAcao={() => void estado.recarregar()} /> : null}
      {evento ? <EstadoTela tipo="semPermissao" titulo="Só a administração do evento abre esta parte" /> : null}
      {!estado.falha && !evento ? <Carregando rotulo="Carregando o evento" /> : null}
    </Tela>
  );
}

export function useMontagem(): Montagem {
  const montagem = useContext(Contexto);
  if (!montagem) throw new Error('useMontagem só funciona dentro do ProvedorDaMontagem.');
  return montagem;
}
