/** Uma pessoa da lista: rosto, nome, ingresso e se já entrou ou devolveu. */
import { View } from 'react-native';
import { Avatar, Icone, Texto, Tocavel, useTema } from '@acessa-evento/ui';
import type { PessoaDoEvento } from './modelo';

export const situacaoDaPessoa = (pessoa: PessoaDoEvento): string => (pessoa.devolvido ? 'Devolveu' : pessoa.entrou ? `${pessoa.tipo}, já entrou` : pessoa.tipo);

/** Como a lista se divide: por tipo de ingresso, e quem devolveu à parte. */
export const grupoDaPessoa = (pessoa: PessoaDoEvento): string => (pessoa.devolvido ? 'Devolvidos' : pessoa.tipo);

export function LinhaDaPessoa({ pessoa, onAbrir }: { readonly pessoa: PessoaDoEvento; readonly onAbrir: () => void }) {
  const situacao = situacaoDaPessoa(pessoa);
  const { cartela } = useTema();
  return (
    <Tocavel accessibilityRole="button" accessibilityLabel={`${pessoa.nome}, ${situacao}`} onPress={onAbrir}>
      <View className="min-h-[66px] flex-row items-center gap-[13px] px-[14px] py-[10px]">
        <Avatar nome={pessoa.nome} tamanho={44} />
        <View className="flex-1"><Texto variante="corpoForte">{pessoa.nome}</Texto><Texto variante="legenda" tom="suave">{situacao}</Texto></View>
        <Icone nome="seguir" tamanho={18} traco={2} cor={cartela.textoSuave} />
      </View>
    </Tocavel>
  );
}
