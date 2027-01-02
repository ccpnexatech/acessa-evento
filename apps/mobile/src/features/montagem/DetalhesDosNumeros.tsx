/** Embaixo da plateia: quanto entrou, quem precisa de quê e o que acharam. Só totais, sem nomes. */
import { View } from 'react-native';
import { Bloco, Secao, Texto } from '@acessa-evento/ui';
import type { TipoDeIngresso } from './modelo';
import { dinheiroDo, quemPrecisa } from './numeros';
import type { Semana } from './numeros';
import { useMontagem } from './ProvedorDaMontagem';

const NOTA = ['', 'Muito ruim', 'Ruim', 'Mais ou menos', 'Bom', 'Muito bom'] as const;

const Linha = ({ nome, valor }: { readonly nome: string; readonly valor: string }) => (
  <View accessible className="min-h-[60px] flex-row items-center justify-between gap-3 px-5 py-2"><View className="flex-1"><Texto variante="corpoGrande">{nome}</Texto></View><Texto variante="subtitulo">{valor}</Texto></View>
);

export function DetalhesDosNumeros({ semana }: { readonly semana: Semana }) {
  const { listas } = useMontagem();
  const { total, detalhe } = dinheiroDo(listas['tipos-ingresso'] as unknown as readonly TipoDeIngresso[]);
  const pedidos = quemPrecisa(semana);
  return (
    <>
      <View accessible className="mt-4 gap-2 px-1"><Texto variante="cartaz">{total}</Texto><Texto variante="corpoGrande" tom="suave">{detalhe}</Texto></View>
      {pedidos.length ? (
        <Secao forte titulo="Quem precisa de quê">
          <Bloco>{pedidos.map(({ nome, quantos }) => <Linha key={nome} nome={nome} valor={quantos} />)}</Bloco>
          <View className="px-1.5"><Texto variante="legenda" tom="suave">Só totais, sem nomes. Grupo pequeno aparece como “menos de 5”, para ninguém ser reconhecido.</Texto></View>
        </Secao>
      ) : null}
      {semana.opinioes.length ? <Secao forte titulo="O que acharam"><Bloco>{semana.opinioes.map(({ nota, texto }, posicao) => <Linha key={posicao} nome={texto ?? 'Sem comentário'} valor={NOTA[nota] ?? ''} />)}</Bloco></Secao> : null}
    </>
  );
}
