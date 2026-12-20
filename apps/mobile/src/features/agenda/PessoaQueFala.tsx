/** Quem fala na sessão: o rosto (iniciais) e, ao lado, o nome e o cargo. */
import { View } from 'react-native';
import { Avatar, Texto } from '@acessa-evento/ui';

interface Props {
  readonly nome: string;
  readonly cargo: string | null;
}

export function PessoaQueFala({ nome, cargo }: Props) {
  return (
    <View accessible className="flex-row items-center gap-3">
      <Avatar nome={nome} tamanho={48} />
      <View className="flex-1">
        <Texto variante="corpoForte">{nome}</Texto>
        {cargo ? <Texto variante="legenda" tom="suave">{cargo}</Texto> : null}
      </View>
    </View>
  );
}
