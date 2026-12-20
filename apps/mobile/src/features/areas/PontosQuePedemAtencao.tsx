/** Os pontos de leitura com problema vêm primeiro; sem nenhum, a gravura de tudo pronto. */
import { View } from 'react-native';
import { Paragrafo, Secao } from '@acessa-evento/ui';
import { Xilo } from '../../shared/xilo/Xilo';
import { CartaoDeArea } from './CartaoDeArea';
import type { PontoHoje } from './modelo';

export function PontosQuePedemAtencao({ pontos }: { readonly pontos: readonly PontoHoje[] }) {
  const atencao = pontos.filter((ponto) => ponto.atencao);
  return (
    <Secao titulo={atencao.length ? 'Pede atenção' : 'Tudo em ordem'}>
      {atencao.length === 0 ? (
        <>
          <View className="items-center py-2"><Xilo nome="tudoPronto" largura={160} decorativa /></View>
          <Paragrafo>Nenhum ponto de leitura precisa de você agora.</Paragrafo>
        </>
      ) : null}
      {atencao.map((ponto) => <CartaoDeArea key={ponto.id} tom="atencao" titulo={ponto.nome} linhas={[ponto.atencao]} />)}
    </Secao>
  );
}
