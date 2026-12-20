/**
 * Selo curto (Libras, Ao vivo, Esgotado). Sempre com texto; ícone opcional.
 */
import { StyleSheet, View } from 'react-native';
import { espaco, raio } from '@acessa-evento/tokens';
import { useTema } from '../../tema/ProvedorKit.tsx';
import { Icone } from '../base/Icone.tsx';
import type { NomeIcone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';

export type TomSelo = 'marca' | 'sucesso' | 'aviso' | 'erro' | 'vivo' | 'neutro' | 1 | 2 | 3 | 4 | 5;

export function Selo({ rotulo, tom = 'marca', icone }: { readonly rotulo: string; readonly tom?: TomSelo; readonly icone?: NomeIcone }) {
  const { cartela: c, modo } = useTema();
  const [fundo, texto] = typeof tom === 'number'
    ? [c.tintas[tom - 1]?.fundo ?? c.marcaSuave, c.tintas[tom - 1]?.texto ?? c.sobreMarcaSuave]
    : tom === 'marca' ? [c.marcaSuave, c.sobreMarcaSuave]
      : tom === 'neutro' ? [c.superficieSuave, c.texto]
        : [c[`${tom}Suave`], c[tom]];
  return (
    <View style={[estilos.selo, { backgroundColor: fundo }, modo === 'alto-contraste' && { borderWidth: 1, borderColor: c.texto }]}>
      {icone ? <Icone nome={icone} tamanho={16} cor={texto} /> : null}
      <Texto variante="rotulo" style={{ color: texto }}>{rotulo}</Texto>
    </View>
  );
}

const estilos = StyleSheet.create({
  selo: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: espaco['1'], paddingHorizontal: espaco['3'], paddingVertical: espaco['1'], borderRadius: raio.pill },
});
