/** Em destaque, Para você e o resto agrupado por mês. */
import { View } from 'react-native';
import { Texto, Titulo } from '@acessa-evento/ui';
import { CartaoEvento } from './CartaoEvento';
import { GrupoDoMes } from './GrupoDoMes';
import { agruparPorMes } from './agrupamentoPorMes';
import { situacao } from './modelo';
import type { SecoesDaVitrine as Secoes } from './vitrine';

interface Props {
  readonly secoes: Secoes;
  readonly hoje: string;
  readonly selecionado?: string;
  readonly aoAbrir: (slug: string) => void;
}

export function SecoesDaVitrine({ secoes: { destaque, paraVoce, resto }, hoje, selecionado, aoAbrir }: Props) {
  return (
    <>
      {destaque ? (
        <View className="gap-3">
          <Titulo nivel="secao">{situacao(destaque, hoje) === 'agora' ? 'Hoje' : 'Em destaque'}</Titulo>
          <CartaoEvento evento={destaque} hoje={hoje} destaque selecionado={selecionado === destaque.slug} onAbrir={() => aoAbrir(destaque.slug)} />
        </View>
      ) : null}
      {paraVoce.length ? (
        <View className="gap-3">
          <Titulo nivel="secao">Para você</Titulo>
          <Texto tom="suave">Pelo que você contou nas boas-vindas.</Texto>
          {paraVoce.map((evento) => <CartaoEvento key={evento.id} evento={evento} hoje={hoje} selecionado={selecionado === evento.slug} onAbrir={() => aoAbrir(evento.slug)} />)}
        </View>
      ) : null}
      {resto.length ? (
        <View className="gap-8">
          {destaque || paraVoce.length ? <Titulo nivel="secao">Mais eventos</Titulo> : null}
          {agruparPorMes(resto).map((grupo) => <GrupoDoMes key={grupo.chave} grupo={grupo} hoje={hoje} selecionado={selecionado} aoAbrir={aoAbrir} />)}
        </View>
      ) : null}
    </>
  );
}
