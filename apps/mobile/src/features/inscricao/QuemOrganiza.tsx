/** A organização e a mesa que responde pelo evento, com rosto e cargo. */
import { View } from 'react-native';
import { Avatar, Bloco, Secao, Texto } from '@acessa-evento/ui';
import { LinhaDeInformacao } from '../../shared/evento/LinhaDeInformacao';
import type { DetalheEvento } from './modelo';
import { rotuloDaPessoa } from './paginaDoEvento';

export function QuemOrganiza({ organizacao, mesa = [] }: Pick<DetalheEvento, 'organizacao' | 'mesa'>) {
  if (!organizacao && !mesa.length) return null;
  return (
    <Secao titulo="Quem organiza">
      <Bloco>
        {organizacao ? <LinhaDeInformacao titulo={organizacao} icone="verificado" /> : null}
        {mesa.map((pessoa) => (
          <View key={pessoa.nome} accessible accessibilityLabel={rotuloDaPessoa(pessoa)} className="flex-row items-center gap-[14px] px-5 py-3">
            <Avatar nome={pessoa.nome} tamanho={46} />
            <View className="flex-1 gap-0.5">
              <Texto variante="rotulo">{pessoa.nome}</Texto>
              {pessoa.cargo ? <Texto variante="legenda" tom="suave">{pessoa.cargo}</Texto> : null}
            </View>
          </View>
        ))}
      </Bloco>
    </Secao>
  );
}
