/** Embaixo da plateia: quanto entrou, quem precisa de quê e o que acharam. Só totais, sem nomes. */
import { View } from 'react-native';
import { Bloco, Secao, Texto } from '@acessa-evento/ui';
import type { TipoDeIngresso } from './modelo';
import { dinheiroDo, quemPrecisa } from './numeros';
import type { Semana } from './numeros';
import { LinhaDeNumero as Linha } from './LinhaDeNumero';
import { OQueAcharam } from './OQueAcharam';
import { useMontagem } from './ProvedorDaMontagem';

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
      <OQueAcharam opinioes={semana.opinioes} />
    </>
  );
}
