/** O que as pessoas pediram para participar e o que acharam. */
import { View } from 'react-native';
import { Bloco, Secao, Texto } from '@acessa-evento/ui';
import type { Semana } from './semana';

const NOME_DO_PEDIDO: Readonly<Record<string, string>> = {
  libras: 'Libras', legenda: 'Legenda', audiodescricao: 'Audiodescrição', acesso_sem_degraus: 'Entrada sem degraus', acompanhante: 'Acompanhante',
};
const NOTA = ['', 'Muito ruim', 'Ruim', 'Mais ou menos', 'Bom', 'Muito bom'] as const;

const Item = ({ nome, valor }: { readonly nome: string; readonly valor: string }) => (
  <View accessible className="min-h-[60px] flex-row items-center justify-between gap-3 px-5 py-3">
    <View className="flex-1"><Texto variante="corpoGrande">{nome}</Texto></View><Texto variante="subtitulo">{valor}</Texto>
  </View>
);

const quantos = (total: number | null): string => (total === null ? 'menos de 5' : total === 1 ? '1 pessoa' : `${total} pessoas`);

export function DetalhesDaSemana({ semana: { recursos, opinioes } }: { readonly semana: Semana }) {
  return (
    <>
      {recursos.length ? (
        <Secao titulo="Quem precisa de quê">
          <Bloco>{recursos.map(({ recurso, quantidade }) => <Item key={recurso} nome={NOME_DO_PEDIDO[recurso] ?? recurso} valor={quantos(quantidade)} />)}</Bloco>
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
