/**
 * Página do evento (protótipo Z2): datas, local, preço e recursos, com a
 * ação de se inscrever. Aberta sem login; a navegação chega por callback.
 */
import { Carregando, EstadoTela, Tela } from '@acessa-evento/ui';
import { useCarga } from '../../shared/hooks/useCarga';
import type { ApiInscricao } from './api';
import { PaginaDoEvento } from './PaginaDoEvento';
import type { AcoesDaPagina } from './PaginaDoEvento';

interface PropsEvento extends AcoesDaPagina {
  readonly slug: string;
  readonly api: ApiInscricao;
}

export function TelaEvento({ slug, api, ...acoes }: PropsEvento) {
  const { dados, carregando, erro, recarregar } = useCarga(() => api.evento(slug), [api, slug]);
  if (dados) return <PaginaDoEvento evento={dados} {...acoes} />;
  return (
    <Tela titulo={carregando ? 'Carregando' : 'Evento indisponível'} voltar={acoes.onVoltar} {...(acoes.rotuloVoltar ? { rotuloVoltar: acoes.rotuloVoltar } : {})}>
      {carregando ? <Carregando rotulo="Carregando o evento" /> : null}
      {erro ? <EstadoTela tipo="erro" titulo="Não deu para abrir o evento" texto={erro} rotuloAcao="Tentar de novo" onAcao={recarregar} /> : null}
    </Tela>
  );
}
