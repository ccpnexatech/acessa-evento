/** Carrega o evento e abre o fluxo de inscrição. */
import { useCarga } from '../../shared/hooks/useCarga';
import { Carregando, EstadoTela, Tela } from '../../shared/ui/componentes';
import type { ApiInscricao } from './api';
import { FluxoInscricao } from './FluxoInscricao';
import type { Ingresso } from './modelo';

interface Props {
  readonly slug: string;
  readonly api: ApiInscricao;
  readonly gerarChave: () => string;
  readonly onConcluido: (i: Ingresso) => void;
  readonly onVerIngresso: () => void;
  readonly onCancelar: () => void;
}

export function TelaInscricao({ slug, api, ...resto }: Props) {
  const { dados, carregando, erro, recarregar } = useCarga(() => api.evento(slug), [api, slug]);
  if (dados) return <FluxoInscricao evento={dados} api={api} {...resto} />;
  return (
    <Tela titulo={carregando ? 'Carregando' : 'Inscrição indisponível'} voltar={resto.onCancelar}>
      {carregando ? <Carregando rotulo="Carregando a inscrição" /> : null}
      {erro ? <EstadoTela tipo="erro" titulo="Não deu para abrir a inscrição" texto={erro} rotuloAcao="Tentar de novo" onAcao={recarregar} /> : null}
    </Tela>
  );
}
