/** A organização e a mesa que responde pelo evento, com rosto e cargo. */
import { View } from 'react-native';
import { Avatar, Secao, Texto } from '@acessa-evento/ui';
import { Dado } from './Dado';
import type { DetalheEvento } from './modelo';
import { rotuloDaPessoa } from './paginaDoEvento';

export function QuemOrganiza({ organizacao, mesa }: Pick<DetalheEvento, 'organizacao' | 'mesa'>) {
  if (!organizacao && !mesa?.length) return null;
  return (
    <Secao titulo="Quem organiza">
      {organizacao ? <Dado icone="verificado">{organizacao}</Dado> : null}
      {mesa?.map((pessoa) => (
        <View key={pessoa.nome} accessible accessibilityLabel={rotuloDaPessoa(pessoa)} className="flex-row items-center gap-3">
          <Avatar nome={pessoa.nome} tamanho={40} />
          <View className="flex-1">
            <Texto variante="corpoForte">{pessoa.nome}</Texto>
            {pessoa.cargo ? <Texto tom="suave">{pessoa.cargo}</Texto> : null}
          </View>
        </View>
      ))}
    </Secao>
  );
}
