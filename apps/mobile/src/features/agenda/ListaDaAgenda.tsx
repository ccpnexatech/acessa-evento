/** As seções do dia (Agora, A seguir, Já passou), ou o vazio com o atalho de limpar os filtros. */
import { EstadoTela } from '@acessa-evento/ui';
import { CartaoAtividade } from './CartaoAtividade';
import { SecaoDeSessoes } from './SecaoDeSessoes';
import type { FiltrosDaAgenda } from './useFiltrosDaAgenda';

interface PropsLista {
  readonly filtros: FiltrosDaAgenda;
  readonly fuso: string;
  readonly favoritas: ReadonlySet<string>;
  readonly selecionada?: string;
  readonly onAbrir: (atividadeId: string) => void;
  readonly onFavoritar: (atividadeId: string) => void;
}

export function ListaDaAgenda({ filtros, fuso, favoritas, selecionada, onAbrir, onFavoritar }: PropsLista) {
  if (!filtros.visiveis.length) {
    return (
      <EstadoTela tipo="vazio" titulo="Nenhuma sessão encontrada" texto="Tente outro dia ou tire algum filtro."
        {...(filtros.filtrando ? { rotuloAcao: 'Limpar busca e filtros', onAcao: filtros.limpar } : {})} />
    );
  }
  return filtros.visiveis.map((secao) => (
    <SecaoDeSessoes key={secao.titulo} titulo={secao.titulo} total={secao.atividades.length}>
      {secao.atividades.map((atividade) => (
        <CartaoAtividade key={atividade.id} atividade={atividade} fuso={fuso} agora={secao.titulo === 'Agora'} favorita={favoritas.has(atividade.id)}
          selecionado={atividade.id === selecionada} aoAbrir={() => onAbrir(atividade.id)} aoFavoritar={() => onFavoritar(atividade.id)} />
      ))}
    </SecaoDeSessoes>
  ));
}
