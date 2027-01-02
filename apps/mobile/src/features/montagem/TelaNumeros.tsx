/** Os números viram gente: a plateia enche conforme as pessoas confirmam, e dá para voltar dia a dia (ADR 0060). */
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { arteDoEvento, ARTES, Botao, Carregando, DiasNaCor, EstadoTela, NumeroGigante, PaginaColorida, Plateia, Texto } from '@acessa-evento/ui';
import { diaDaSemana } from '../../shared/evento/datas';
import { useCarga } from '../../shared/hooks/useCarga';
import { DetalhesDosNumeros } from './DetalhesDosNumeros';
import { comLimite, depoisDoEvento, fraseDoNumero, pessoasAte, ritmoDaSemana } from './numeros';
import { useMontagem } from './ProvedorDaMontagem';

const LARGURA_MAXIMA = 560;

export function TelaNumeros({ onChamar, onVoltar }: { readonly onChamar: () => void; readonly onVoltar: () => void }) {
  const { evento: { slug, arte, tipo, confirmados = 0, vagas = 0, fim, semDia }, api, hoje } = useMontagem();
  const { dados: semana, erro, recarregar } = useCarga(() => api.semana(slug), [api, slug]);
  // Depois do último dia não há ritmo nem convite: fica quanta gente pegou ingresso, o dinheiro e as opiniões.
  const jaFoi = !semDia && fim < hoje;
  const largura = Math.min(useWindowDimensions().width, LARGURA_MAXIMA);
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const cores = ARTES[arteDoEvento(arte, tipo)];
  const ultimo = semana?.dias.at(-1)?.dia ?? hoje;
  const passado = semana && escolhido && escolhido !== ultimo ? semana.dias.find(({ dia }) => dia === escolhido) : undefined;
  const total = semana && passado ? pessoasAte(semana, passado.dia, confirmados) : confirmados;
  const dias = (semana?.dias ?? []).map(({ dia, novos }) => {
    const nome = dia === ultimo ? 'hoje' : diaDaSemana(dia);
    return { dia, nome: dia === ultimo ? nome : nome.slice(0, 3), fala: `${nome}, ${novos === 1 ? '1 pessoa' : `${novos} pessoas`}` };
  });
  const topo = (
    <View>
      <NumeroGigante numero={total} frase={jaFoi ? depoisDoEvento(total) : fraseDoNumero(total, vagas, passado)} cor={cores.texto} />
      <View className="mt-6"><Plateia confirmados={total} vagas={comLimite(vagas)} largura={largura} arte={arte} tipo={tipo} /></View>
      {jaFoi ? null : <DiasNaCor dias={dias} escolhido={escolhido ?? ultimo} arte={arte} tipo={tipo} aoEscolher={setEscolhido} />}
    </View>
  );
  return (
    <PaginaColorida cor={cores.fundo} voltar={onVoltar} topo={topo}>
      {semana && !jaFoi ? <View className="px-1"><Texto variante="chamada">{ritmoDaSemana(semana, confirmados, vagas, hoje)}</Texto></View> : null}
      {jaFoi ? null : <Botao rotulo={comLimite(vagas) && confirmados >= vagas ? 'Mandar o endereço' : 'Chamar mais gente'} onPress={onChamar} />}
      {!semana && !erro ? <Carregando rotulo="Carregando a semana" /> : null}
      {erro ? <EstadoTela tipo="erro" titulo="Não deu para carregar" texto={erro} rotuloAcao="Tentar de novo" onAcao={recarregar} /> : null}
      {semana && confirmados ? <DetalhesDosNumeros semana={semana} /> : null}
    </PaginaColorida>
  );
}
