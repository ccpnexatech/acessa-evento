/**
 * Faixa de aviso com ícone, título e texto. Fala ao aparecer quando é erro.
 */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { espaco, raio } from '@acessa-evento/tokens';
import { useTema } from '../../tema/ProvedorKit.tsx';
import { Icone } from '../base/Icone.tsx';
import type { NomeIcone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';

export function Aviso({ tom = 'info', titulo, children, acao }: { readonly tom?: 'info' | 'sucesso' | 'aviso' | 'erro'; readonly titulo: string; readonly children?: ReactNode; readonly acao?: ReactNode }) {
  const { cartela, modo } = useTema();
  const fundo = tom === 'info' ? cartela.marcaClara : cartela[`${tom}Suave`];
  const cor = tom === 'info' ? cartela.marcaForte : cartela[tom];
  const icone: NomeIcone = tom === 'info' ? 'info' : tom === 'sucesso' ? 'sucesso' : tom === 'aviso' ? 'aviso' : 'erro';
  return (
    <View
      accessibilityRole={tom === 'erro' ? 'alert' : undefined}
      style={[estilos.aviso, { backgroundColor: fundo, borderLeftColor: cor }, modo === 'alto-contraste' && { borderWidth: 2, borderColor: cartela.texto }]}
    >
      <Icone nome={icone} cor={cor} />
      <View style={estilos.flex}>
        <Texto variante="corpoForte" style={{ color: cor }}>{titulo}</Texto>
        {typeof children === 'string' ? <Texto>{children}</Texto> : children}
        {acao}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  aviso: { flexDirection: 'row', gap: espaco['3'], padding: espaco['4'], borderRadius: raio.md, borderLeftWidth: 4 },
});
