/** Quem entrou: rosto, nome e e-mail. */
import { View } from 'react-native';
import { Avatar, Cartao, Texto } from '@acessa-evento/ui';
import { rotuloDaConta } from './modelo';

export function CartaoDaConta({ nome, email }: { readonly nome: string; readonly email?: string }) {
  return (
    <Cartao>
      <View className="flex-row items-center gap-3" accessible accessibilityLabel={rotuloDaConta(nome, email)}>
        <Avatar nome={nome || 'Você'} tamanho={64} />
        <View className="flex-1">
          <Texto variante="titulo">{nome || 'Você'}</Texto>
          {email && email !== nome ? <Texto tom="suave">{email}</Texto> : null}
        </View>
      </View>
    </Cartao>
  );
}
