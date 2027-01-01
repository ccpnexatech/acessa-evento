/** Quem fala e o que a atividade oferece: rostos sobrepostos, os nomes e "Libras e legenda". */
import { View } from 'react-native';
import { Avatar, Texto } from '@acessa-evento/ui';
import type { Atividade } from './modelo';
import { juntar, nomesCurtos, recursosFalados } from './quemFala';

export function PessoasQueFalam({ atividade, tamanho }: { readonly atividade: Pick<Atividade, 'palestrantes' | 'recursos'>; readonly tamanho: number }) {
  const { palestrantes, recursos } = atividade;
  const nomes = juntar(nomesCurtos(palestrantes.map((pessoa) => pessoa.nome)));
  const acesso = recursosFalados(recursos);
  if (!nomes && !acesso) return null;
  return (
    <View accessible className="flex-row items-center gap-3">
      {palestrantes.length ? <View className="flex-row">
        {palestrantes.slice(0, 2).map((pessoa, indice) => (
          <View key={pessoa.nome} className="rounded-pilula border-2 border-superficie" style={indice ? { marginLeft: -12 } : null}><Avatar nome={pessoa.nome} tamanho={tamanho - 4} /></View>
        ))}
      </View> : null}
      <View className="flex-1">
        {nomes ? <Texto variante="legenda" peso="500">{nomes}</Texto> : null}
        {acesso ? <Texto variante="legenda" tom="suave">{acesso}</Texto> : null}
      </View>
    </View>
  );
}
