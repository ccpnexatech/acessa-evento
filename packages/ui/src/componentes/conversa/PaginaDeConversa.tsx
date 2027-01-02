/** A conversa entre quem está no evento e a equipe: quem é, as mensagens e o campo sempre à mão, acima do teclado. */
import { useRef } from 'react';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { BotaoRedondo } from '../acoes/BotaoRedondo.tsx';
import { Texto } from '../base/Texto.tsx';
import { AcimaDoTeclado } from '../estrutura/AcimaDoTeclado.tsx';
import { BarraDeStatus, useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { Avatar } from '../pessoas/Avatar.tsx';
import { BalaoDeMensagem } from './BalaoDeMensagem.tsx';
import { EscritaDaConversa } from './EscritaDaConversa.tsx';

interface Props {
  readonly titulo: string;
  readonly detalhe: string;
  readonly mensagens: readonly { readonly id: string; readonly texto: string; readonly minha: boolean }[];
  /** Dentro da última mensagem do outro lado: o próximo passo. */
  readonly passo?: ReactNode;
  readonly prontas: readonly string[];
  readonly erro: string | null;
  readonly mandando: boolean;
  readonly aoMandar: (texto: string) => Promise<boolean>;
  readonly voltar: () => void;
}

export function PaginaDeConversa({ titulo, detalhe, mensagens, passo, voltar, ...escrita }: Props) {
  const { cartela } = useTema();
  const margens = useMargensSeguras();
  const rolagem = useRef<ScrollViewInstance>(null);
  const ultima = mensagens.at(-1);
  return (
    <AcimaDoTeclado fundo={cartela.fundo}>
      <BarraDeStatus />
      <View style={[estilos.alto, { paddingTop: margens.top + 4 }]}>
        <BotaoRedondo icone="voltar" rotulo="Voltar" onPress={voltar} />
        <View style={estilos.nome}><Texto accessibilityRole="header" variante="titulo">{titulo}</Texto><Texto variante="legenda" tom="suave">{detalhe}</Texto></View>
        <Avatar nome={titulo} tamanho={46} />
      </View>
      <ScrollView ref={rolagem} accessibilityLiveRegion="polite" keyboardShouldPersistTaps="handled" onContentSizeChange={() => rolagem.current?.scrollToEnd({ animated: true })} contentContainerStyle={estilos.mensagens}>
        {mensagens.map(({ id, texto, minha }) => <BalaoDeMensagem key={id} texto={texto} minha={minha} quem={titulo}>{passo && id === ultima?.id && !minha ? passo : null}</BalaoDeMensagem>)}
      </ScrollView>
      <View style={{ paddingBottom: Math.max(margens.bottom, 16) + 8 }}><EscritaDaConversa {...escrita} /></View>
    </AcimaDoTeclado>
  );
}

const estilos = StyleSheet.create({
  alto: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingBottom: 14 },
  nome: { flex: 1 },
  mensagens: { flexGrow: 1, gap: 10, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 16 },
});
