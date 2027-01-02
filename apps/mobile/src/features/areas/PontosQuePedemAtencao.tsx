/** Os pontos de leitura com problema vêm primeiro; sem nenhum, diz que está tudo em ordem. */
import { Paragrafo, Secao } from '@acessa-evento/ui';
import { CartaoDeArea } from './CartaoDeArea';
import type { PontoHoje } from './modelo';

export function PontosQuePedemAtencao({ pontos }: { readonly pontos: readonly PontoHoje[] }) {
  const atencao = pontos.filter((ponto) => ponto.atencao);
  return (
    <Secao titulo={atencao.length ? 'Pede atenção' : 'Tudo em ordem'}>
      {atencao.length === 0 ? <Paragrafo>Nenhum ponto de leitura precisa de você agora.</Paragrafo> : null}
      {atencao.map((ponto) => <CartaoDeArea key={ponto.id} tom="atencao" titulo={ponto.nome} linhas={[ponto.atencao]} />)}
    </Secao>
  );
}
