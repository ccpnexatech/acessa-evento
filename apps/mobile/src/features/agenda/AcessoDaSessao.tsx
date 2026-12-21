/** Cartão com onde a sessão acontece e os recursos de acessibilidade dela; some quando não há nenhum dos dois. */
import { View } from 'react-native';
import { InformacaoDaSessao } from './InformacaoDaSessao';
import { NOME_RECURSO } from './modelo';
import type { Atividade } from './modelo';

export function AcessoDaSessao({ sala, recursos }: Pick<Atividade, 'sala' | 'recursos'>) {
  if (!sala && !recursos.length) return null;
  return (
    <View className="rounded-bloco bg-superficie py-1 shadow-cartao">
      {sala ? <InformacaoDaSessao icone="local" titulo={`${sala.nome} · ${sala.local}`} detalhe={sala.acessibilidade} /> : null}
      {recursos.length ? <InformacaoDaSessao icone="libras" titulo="Acessibilidade na sessão" detalhe={recursos.map((recurso) => NOME_RECURSO[recurso]).join(' · ')} /> : null}
    </View>
  );
}
