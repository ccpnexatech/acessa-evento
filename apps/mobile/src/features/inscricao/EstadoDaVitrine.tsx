/** O que a vitrine diz além dos cartões: sem internet, quantos eventos, carregando, erro ou lista vazia. */
import { View } from 'react-native';
import { Aviso, Botao, EstadoTela, Texto } from '@acessa-evento/ui';
import { EsqueletoDaLista } from './EsqueletoDaLista';
import { contagemDeEventos } from './vitrine';
import { quando } from '../../shared/formato';
import { Xilo } from '../../shared/xilo/Xilo';

interface Props {
  readonly total: number | null;
  readonly salvaEm: string | null;
  readonly carregando: boolean;
  readonly erro: string | null;
  readonly filtrando: boolean;
  readonly aoLimpar: () => void;
  readonly aoTentarDeNovo: () => void;
}

export function EstadoDaVitrine({ total, salvaEm, carregando, erro, filtrando, aoLimpar, aoTentarDeNovo }: Props) {
  if (erro) return <EstadoTela tipo="erro" titulo="Não deu para carregar" texto={erro} rotuloAcao="Tentar de novo" onAcao={aoTentarDeNovo} ilustracao={<Xilo nome="semInternet" largura={120} />} />;
  if (total === null) return carregando ? <EsqueletoDaLista /> : null;
  return (
    <>
      {salvaEm ? <Aviso tom="aviso" titulo="Sem internet">{`Mostrando a lista salva ${quando(salvaEm, Date.now())}. Para se inscrever, conecte de novo.`}</Aviso> : null}
      <View className="min-h-[44px] flex-row items-center justify-between">
        <Texto variante="rotulo" tom="suave" accessibilityLiveRegion="polite">{carregando ? 'Procurando…' : contagemDeEventos(total)}</Texto>
        {filtrando ? <Botao variante="texto" icone="fechar" rotulo="Limpar filtros" onPress={aoLimpar} /> : null}
      </View>
      {total === 0 ? (
        <EstadoTela tipo="vazio" titulo={filtrando ? 'Nenhum evento com esses filtros.' : 'Nenhum evento publicado por enquanto.'}
          texto={filtrando ? 'Tire um filtro ou busque por outra palavra.' : 'Volte daqui a pouco: eventos novos aparecem aqui.'}
          {...(filtrando ? { rotuloAcao: 'Limpar filtros', onAcao: aoLimpar } : {})} ilustracao={<Xilo nome="nadaPorAqui" largura={120} />} />
      ) : null}
    </>
  );
}
