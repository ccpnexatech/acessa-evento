/** Quem fala no evento, em ordem alfabética, com a atividade de cada pessoa. */
import { View } from 'react-native';
import { Avatar, Bloco, Texto, Tocavel } from '@acessa-evento/ui';
import type { Atividade } from './modelo';
import { pessoasDaAgenda } from './quemFala';
import { horaCheia } from './tempo';

export function PessoasDaProgramacao({ atividades, fuso, onAbrir }: { readonly atividades: readonly Atividade[]; readonly fuso: string; readonly onAbrir: (id: string) => void }) {
  const pessoas = pessoasDaAgenda(atividades);
  if (!pessoas.length) return <Texto tom="suave" className="px-1">A organização ainda não disse quem fala.</Texto>;
  return (
    <Bloco>
      {pessoas.map(({ nome, cargo, atividade }) => (
        <Tocavel key={nome} accessibilityRole="button" accessibilityLabel={[nome, cargo, atividade.titulo].filter(Boolean).join(', ')} accessibilityHint="Abre a atividade" onPress={() => onAbrir(atividade.id)}>
          <View className="flex-row items-center gap-[14px] px-4 py-3">
            <Avatar nome={nome} tamanho={46} />
            <View className="flex-1 gap-0.5">
              <Texto variante="rotulo">{nome}</Texto>
              <Texto variante="legenda" tom="suave">{`${atividade.titulo}, ${horaCheia(atividade.inicio, fuso)}`}</Texto>
            </View>
          </View>
        </Tocavel>
      ))}
    </Bloco>
  );
}
