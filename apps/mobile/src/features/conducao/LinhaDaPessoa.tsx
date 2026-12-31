/** Uma pessoa da lista: rosto, nome, ingresso e se já entrou ou devolveu. */
import { View } from 'react-native';
import { Avatar, Texto, Tocavel } from '@acessa-evento/ui';
import type { PessoaDoEvento } from './modelo';

export const situacaoDaPessoa = (pessoa: PessoaDoEvento): string => (pessoa.devolvido ? 'Devolveu' : pessoa.entrou ? `${pessoa.tipo}, já entrou` : pessoa.tipo);

export function LinhaDaPessoa({ pessoa, onAbrir }: { readonly pessoa: PessoaDoEvento; readonly onAbrir: () => void }) {
  const situacao = situacaoDaPessoa(pessoa);
  return (
    <Tocavel accessibilityRole="button" accessibilityLabel={`${pessoa.nome}, ${situacao}`} onPress={onAbrir}>
      <View className="min-h-[64px] flex-row items-center gap-3 px-2 py-2">
        <Avatar nome={pessoa.nome} tamanho={44} />
        <View className="flex-1"><Texto variante="corpoForte">{pessoa.nome}</Texto><Texto variante="legenda" tom="suave">{situacao}</Texto></View>
      </View>
    </Tocavel>
  );
}
