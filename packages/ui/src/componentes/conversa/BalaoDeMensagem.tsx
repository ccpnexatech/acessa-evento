/** Uma mensagem da conversa: a de quem lê vem da direita, em laranja; a do outro lado, branca e com o rosto. */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { Anima } from '../movimento/Anima.tsx';
import { Avatar } from '../pessoas/Avatar.tsx';
import { SOCORRO } from './cores.ts';

export function BalaoDeMensagem({ texto, minha, quem, children }: { readonly texto: string; readonly minha: boolean; readonly quem: string; readonly children?: ReactNode }) {
  const { cartela, modo } = useTema();
  return (
    <Anima jeito="nova" style={[estilos.linha, minha && estilos.minha]}>
      {minha ? null : <Avatar nome={quem} tamanho={36} />}
      <View style={[estilos.balao, minha ? estilos.cantoMeu : estilos.cantoDela, { backgroundColor: minha ? SOCORRO.fundo : cartela.superficie }, modo === 'alto-contraste' && { borderWidth: 2, borderColor: cartela.texto }]}>
        <Texto accessibilityLabel={`${minha ? 'Você' : quem}: ${texto}`} variante="corpoGrande" tom={minha ? 'branco' : 'texto'}>{texto}</Texto>
        {children}
      </View>
    </Anima>
  );
}

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'flex-end', gap: 9 },
  minha: { justifyContent: 'flex-end' },
  balao: { maxWidth: '78%', gap: 12, paddingHorizontal: 17, paddingVertical: 13, borderRadius: 24 },
  cantoMeu: { borderBottomRightRadius: 8 },
  cantoDela: { borderBottomLeftRadius: 8 },
});
