/** Dia a dia, o que as pessoas pediram para participar e o que acharam. */
import { View } from 'react-native';
import { Bloco, Secao, Texto } from '@acessa-evento/ui';
import { diaDaSemana } from './modelo';
import type { Semana } from './modelo';

const NOME_DO_PEDIDO: Readonly<Record<string, string>> = {
  libras: 'Intérprete de Libras', legenda: 'Legenda', audiodescricao: 'Audiodescrição', acesso_sem_degraus: 'Entrada sem degraus', acompanhante: 'Acompanhante',
};
const NOTA = ['', 'Muito ruim', 'Ruim', 'Mais ou menos', 'Bom', 'Muito bom'] as const;

const Item = ({ nome, valor }: { readonly nome: string; readonly valor: string }) => (
  <View accessible className="min-h-[48px] flex-row items-center justify-between gap-3 px-2 py-2">
    <View className="flex-1"><Texto>{nome}</Texto></View><Texto variante="corpoForte">{valor}</Texto>
  </View>
);

export function DetalhesDaSemana({ semana: { dias, recursos, opinioes } }: { readonly semana: Semana }) {
  const hoje = dias.length - 1;
  return (
    <>
      <Secao titulo="Nos últimos sete dias">
        <Bloco>{dias.map(({ dia, novos }, indice) => <Item key={dia} nome={indice === hoje ? 'Hoje' : diaDaSemana(dia)} valor={novos ? `+${novos}` : '0'} />)}</Bloco>
      </Secao>
      {recursos.length ? (
        <Secao titulo="O que pediram para participar">
          <Bloco>{recursos.map(({ recurso, quantidade }) => <Item key={recurso} nome={NOME_DO_PEDIDO[recurso] ?? recurso} valor={quantidade === null ? 'Menos de 5' : String(quantidade)} />)}</Bloco>
        </Secao>
      ) : null}
      {opinioes.length ? (
        <Secao titulo="O que acharam">
          <Bloco>{opinioes.map(({ nota, texto }, indice) => <Item key={indice} nome={texto ?? 'Sem comentário'} valor={NOTA[nota] ?? ''} />)}</Bloco>
        </Secao>
      ) : null}
    </>
  );
}
