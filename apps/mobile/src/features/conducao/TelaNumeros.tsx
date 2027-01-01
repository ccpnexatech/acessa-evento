/** Os números viram gente: a plateia enche conforme as pessoas confirmam, e dá para voltar dia a dia (ADR 0056 e 0058). */
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { arteDoEvento, ARTES, Botao, Carregando, EstadoTela, NumeroGigante, PaginaColorida, Plateia, Texto } from '@acessa-evento/ui';
import { useCarga } from '../../shared/hooks/useCarga';
import type { ApiConducao } from './api';
import { DiasDaSemana } from './DiasDaSemana';
import { quantasCabem } from './modelo';
import { confirmadosAte, fraseDaSemana } from './semana';
import type { EventoConduzido } from './modelo';
import { DetalhesDaSemana } from './DetalhesDaSemana';

interface Props {
  readonly evento: EventoConduzido;
  readonly api: Pick<ApiConducao, 'semana'>;
  readonly onCompartilhar: () => void;
  readonly onVoltar: () => void;
}

const LARGURA_MAXIMA = 560;

export function TelaNumeros({ evento, api, onCompartilhar, onVoltar }: Props) {
  const { dados: semana, carregando, erro, recarregar } = useCarga(() => api.semana(evento.slug), [api, evento.slug]);
  const largura = Math.min(useWindowDimensions().width, LARGURA_MAXIMA);
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const { confirmados = 0, vagas = 0, arte, tipo } = evento;
  const cores = ARTES[arteDoEvento(arte, tipo)];
  const total = semana && escolhido ? confirmadosAte(semana.dias, escolhido, confirmados) : confirmados;
  const legenda = `${total === 1 ? 'pessoa vai' : 'pessoas vão'}. ${quantasCabem(total, vagas)}`;
  const topo = (
    <View>
      <NumeroGigante numero={total} frase={legenda} cor={cores.texto} />
      <View className="mt-5"><Plateia confirmados={total} vagas={vagas} largura={largura} arte={arte} tipo={tipo} /></View>
      {semana ? <DiasDaSemana dias={semana.dias} escolhido={escolhido ?? semana.dias.at(-1)?.dia ?? ''} cores={cores} aoEscolher={setEscolhido} /> : <View className="h-6" />}
    </View>
  );
  return (
    <PaginaColorida cor={cores.fundo} voltar={onVoltar} topo={topo}>
      {semana ? <Texto variante="chamada" className="px-1">{fraseDaSemana(semana.dias, vagas - confirmados)}</Texto> : null}
      {evento.publicado ? <Botao rotulo="Chamar mais gente" onPress={onCompartilhar} /> : null}
      {carregando && !semana ? <Carregando rotulo="Carregando a semana" /> : null}
      {erro ? <EstadoTela tipo="erro" titulo="Não deu para carregar" texto={erro} rotuloAcao="Tentar de novo" onAcao={recarregar} /> : null}
      {semana ? <DetalhesDaSemana semana={semana} /> : null}
    </PaginaColorida>
  );
}
