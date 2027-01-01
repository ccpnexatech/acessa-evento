/** Procurar um evento: o que escrever, o que ele precisa ter e onde (ADR 0058). Filtra a lista já baixada, então responde na hora e sem internet. */
import { useState } from 'react';
import { Botao, CampoBusca, EstadoTela, Tela, Texto, Titulo } from '@acessa-evento/ui';
import type { Cofre } from '../../shared/armazenamento/cofre';
import type { ApiInscricao } from './api';
import { EsqueletoDaLista } from './EsqueletoDaLista';
import { FileiraDeFiltros } from './FileiraDeFiltros';
import { cidadesDaLista, filtrarLocal } from './filtrosDaVitrine';
import type { FiltrosDaBusca } from './filtrosDaVitrine';
import { FILTROS_RECURSO } from './modelo';
import type { RecursoEvento } from './modelo';
import { ResultadoDaBusca } from './ResultadoDaBusca';
import { useVitrine } from './useVitrine';
import { contagemDeEventos, hojeEm } from './vitrine';

const SEM_FILTRO: FiltrosDaBusca = { recursos: [], cidade: null, texto: '' };
const TODOS = 'Todos os lugares';

interface Props {
  readonly api: ApiInscricao;
  readonly cofre?: Cofre;
  readonly hoje?: string;
  readonly onAbrir: (slug: string) => void;
  readonly onVoltar: () => void;
}

export function TelaBuscar({ api, cofre, hoje = hojeEm(), onAbrir, onVoltar }: Props) {
  const { eventos: todos, erro, recarregar } = useVitrine(api, cofre);
  const [filtros, setFiltros] = useState(SEM_FILTRO);
  const eventos = (todos ?? []).filter((evento) => evento.fim >= hoje);
  const achados = filtrarLocal(eventos, filtros);
  const mudar = (parte: Partial<FiltrosDaBusca>) => setFiltros((antes) => ({ ...antes, ...parte }));
  const alternar = (valor: string) => mudar({ recursos: filtros.recursos.includes(valor as RecursoEvento) ? filtros.recursos.filter((recurso) => recurso !== valor) : [...filtros.recursos, valor as RecursoEvento] });
  const campo = <CampoBusca rotulo="Buscar eventos" placeholder="Nome, cidade ou assunto" value={filtros.texto} onChangeText={(texto) => mudar({ texto })} autoCorrect={false} />;
  return (
    <Tela titulo="Buscar" voltar={onVoltar} centro={campo}>
      <FileiraDeFiltros titulo="Precisa ter" opcoes={FILTROS_RECURSO.map(({ valor, curto }) => ({ valor, rotulo: curto }))} ligadas={filtros.recursos} aoTocar={alternar} />
      <FileiraDeFiltros titulo="Onde" opcoes={[TODOS, ...cidadesDaLista(eventos)].map((cidade) => ({ valor: cidade, rotulo: cidade }))} ligadas={[filtros.cidade ?? TODOS]} aoTocar={(cidade) => mudar({ cidade: cidade === TODOS ? null : cidade })} />
      {erro ? <EstadoTela tipo="erro" titulo="Não deu para carregar" texto={erro} rotuloAcao="Tentar de novo" onAcao={recarregar} /> : null}
      {!todos && !erro ? <EsqueletoDaLista /> : null}
      {todos && achados.length ? <Titulo accessibilityLiveRegion="polite" className="px-1" variante="tituloMedio">{contagemDeEventos(achados.length)}</Titulo> : null}
      {todos && !achados.length ? (
        <>
          <Titulo accessibilityLiveRegion="polite" variante="display" style={{ paddingHorizontal: 4, marginTop: 12 }}>{filtros.texto.trim() ? `Nada com “${filtros.texto.trim()}” por aqui ainda` : 'Nada assim por aqui ainda'}</Titulo>
          <Texto variante="corpoGrande" tom="suave" className="px-1">Tire um filtro ou escreva outra palavra. Eventos novos aparecem toda semana.</Texto>
          <Botao rotulo="Tirar os filtros" onPress={() => setFiltros(SEM_FILTRO)} />
        </>
      ) : null}
      <ResultadoDaBusca eventos={achados} hoje={hoje} onAbrir={onAbrir} />
    </Tela>
  );
}
