/** Uma opção da pergunta, numa linha do bloco; a escolhida fica marcada ao voltar. */
import { Icone, Linha } from '@acessa-evento/ui';

export function BotaoOpcao({ rotulo, selecionada, onPress }: { readonly rotulo: string; readonly selecionada: boolean; readonly onPress: () => void }) {
  return <Linha titulo={rotulo} selecionada={selecionada} onPress={onPress} {...(selecionada ? { direita: <Icone nome="certo" tamanho={22} /> } : {})} />;
}
