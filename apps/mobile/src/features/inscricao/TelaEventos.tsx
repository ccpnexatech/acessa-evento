/**
 * Eventos: temas no alto, uma faixa com os dias e os ingressos de cada dia
 * (ADR 0058). Aberta sem login; a navegação chega por callback.
 */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { AbasDeTexto, Tela, useTema } from '@acessa-evento/ui';
import type { ApiInscricao } from './api';
import { EstadoDaVitrine } from './EstadoDaVitrine';
import { GrupoDoDia } from './GrupoDoDia';
import { agruparPorDia, doTema, TEMAS } from './porDia';
import type { Tema } from './porDia';
import { useListaPorDia } from './useListaPorDia';
import { useVitrine } from './useVitrine';
import { hojeEm } from './vitrine';
import type { Cofre } from '../../shared/armazenamento/cofre';
import { FaixaDeDias } from '../../shared/evento/FaixaDeDias';
import { usePuxar } from '../../shared/hooks/usePuxar';

interface Props {
  readonly api: ApiInscricao;
  readonly onAbrir: (slug: string) => void;
  readonly onVerIngresso: (slug: string) => void;
  /** Data de hoje (AAAA-MM-DD); os testes fixam. */
  readonly hoje?: string;
  /** Evento aberto ao lado da lista, no dobrável aberto (ADR 0045): o cartão fica marcado. */
  readonly selecionado?: string;
  readonly cofre?: Cofre;
  /** Botões ao lado do título (buscar, salvos). */
  readonly acao?: ReactNode;
  /** Endereços dos eventos em que a pessoa já tem ingresso. */
  readonly comIngresso?: ReadonlySet<string>;
}

const NENHUM: ReadonlySet<string> = new Set();

export function TelaEventos({ api, onAbrir, onVerIngresso, hoje = hojeEm(), selecionado, cofre, acao, comIngresso = NENHUM }: Props) {
  const { reduzirMovimento } = useTema();
  const vitrine = useVitrine(api, cofre);
  const puxar = usePuxar(vitrine.recarregar, vitrine.carregando);
  const [tema, setTema] = useState<Tema>('todos');
  const [aberto, setAberto] = useState<string | null>(null);
  const grupos = agruparPorDia(doTema(vitrine.erro ? [] : vitrine.eventos ?? [], tema), hoje);
  const lista = useListaPorDia(grupos, reduzirMovimento);
  const escolherTema = (valor: string) => { setTema(valor as Tema); setAberto(null); lista.aoTopo(); };
  const irPara = (dia: string) => { setAberto(null); lista.irPara(dia); };
  const dias = <FaixaDeDias dias={grupos} escolhido={lista.escolhido} aoEscolher={irPara} />;
  const acoes = { aberto, selecionado, comIngresso, aoAbrir: onAbrir, aoVerIngresso: onVerIngresso, aoAlternar: (slug: string) => setAberto(aberto === slug ? null : slug) };
  return (
    <Tela titulo="Eventos" acao={acao} rolagem={lista.rolagem} preso={lista.presa && grupos.length ? dias : undefined} {...(vitrine.eventos ? puxar : {})}>
      <AbasDeTexto rotulo="Tema" opcoes={TEMAS} escolhida={tema} aoEscolher={escolherTema} />
      <EstadoDaVitrine {...vitrine} total={vitrine.eventos ? grupos.length : null} temTema={tema !== 'todos'} aoVerTodos={() => escolherTema('todos')} />
      {grupos.length ? dias : null}
      {grupos.map((grupo) => <GrupoDoDia key={grupo.dia} grupo={grupo} hoje={hoje} acoes={acoes} aoMedir={lista.medir(grupo.dia)} />)}
    </Tela>
  );
}
