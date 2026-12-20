/**
 * Explorar (A2 do design): busca, categorias, filtros de acessibilidade e os
 * eventos em seções. Aberta sem login; a navegação chega por callback.
 */
import { Keyboard } from 'react-native';
import { Paragrafo, Tela } from '@acessa-evento/ui';
import type { ApiInscricao } from './api';
import { ChamadaParaOrganizar } from './ChamadaParaOrganizar';
import { EstadoDaVitrine } from './EstadoDaVitrine';
import { FiltrosDaVitrine } from './FiltrosDaVitrine';
import { SecoesDaVitrine } from './SecoesDaVitrine';
import { SeusEventos } from './SeusEventos';
import type { Ingresso } from './modelo';
import { useVitrine } from './useVitrine';
import { hojeEm, secoesDaVitrine } from './vitrine';
import type { Cofre } from '../../shared/armazenamento/cofre';
import { usePuxar } from '../../shared/hooks/usePuxar';
import type { Interesses } from '../../shared/vitrine/interesses';

interface Props {
  readonly api: ApiInscricao;
  readonly onAbrir: (slug: string) => void;
  /** CTA para quem organiza: abre "Montar meu evento". */
  readonly onOrganizar?: () => void;
  /** O que a pessoa contou nas boas-vindas: sem filtro, esses eventos vêm primeiro em "Para você". */
  readonly interesses?: Interesses;
  /** Data de hoje (AAAA-MM-DD); os testes fixam. */
  readonly hoje?: string;
  /** Evento aberto ao lado da lista, no dobrável aberto (ADR 0045): o cartão fica marcado. */
  readonly selecionado?: string;
  readonly cofre?: Cofre;
  /** Eventos em que a pessoa já tem ingresso: aparecem primeiro, em "Seus eventos". */
  readonly seusEventos?: readonly Ingresso['evento'][];
}

export function TelaEventos({ api, onAbrir: abrirEvento, onOrganizar, interesses, hoje = hojeEm(), selecionado, cofre, seusEventos = [] }: Props) {
  const vitrine = useVitrine(api, cofre);
  const puxar = usePuxar(vitrine.recarregar, vitrine.carregando);
  const onAbrir = (slug: string) => {
    Keyboard.dismiss(); // O teclado da busca não fica aberto por cima da página do evento.
    abrirEvento(slug);
  };
  const eventos = vitrine.erro ? null : vitrine.eventos;
  return (
    <Tela titulo="Eventos" sobretitulo="Explorar" {...(vitrine.eventos ? puxar : {})}>
      <Paragrafo secundario>Shows, cursos, feiras e congressos com a acessibilidade dita antes de você chegar.</Paragrafo>
      {vitrine.filtrando ? null : <SeusEventos eventos={seusEventos} aoAbrir={onAbrir} />}
      <FiltrosDaVitrine texto={vitrine.texto} tipo={vitrine.tipo} recurso={vitrine.recurso} aoBuscar={vitrine.setTexto} aoEscolherTipo={vitrine.setTipo} aoEscolherRecurso={vitrine.setRecurso} />
      <EstadoDaVitrine total={eventos?.length ?? null} salvaEm={vitrine.salvaEm} carregando={vitrine.carregando} erro={vitrine.erro} filtrando={vitrine.filtrando} aoLimpar={vitrine.limpar} aoTentarDeNovo={vitrine.recarregar} />
      {eventos ? <SecoesDaVitrine secoes={secoesDaVitrine(eventos, vitrine.filtrando, hoje, interesses)} hoje={hoje} {...(selecionado ? { selecionado } : {})} aoAbrir={onAbrir} /> : null}
      {onOrganizar ? <ChamadaParaOrganizar onOrganizar={onOrganizar} /> : null}
    </Tela>
  );
}
