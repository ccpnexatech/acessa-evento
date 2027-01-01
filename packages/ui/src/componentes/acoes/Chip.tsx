/**
 * Chip de filtro (role togglebutton): pílula branca que fica preta quando
 * ligada. A mudança de fundo é grande e o estado vai para o leitor de tela;
 * no alto contraste, o ligado ganha também o certo.
 */
import { StyleSheet } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Icone } from '../base/Icone.tsx';
import type { NomeIcone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

export interface PropsChip {
  readonly rotulo: string;
  readonly ligado: boolean;
  readonly onMudar: (ligado: boolean) => void;
  readonly icone?: NomeIcone;
  /** Sobre um cartão branco, o chip desligado fica cinza. */
  readonly sobreCartao?: boolean;
}

export function Chip({ rotulo, ligado, onMudar, sobreCartao = false }: PropsChip) {
  const { cartela, modo } = useTema();
  const forte = modo === 'alto-contraste';
  return (
    <Tocavel
      accessibilityRole="togglebutton"
      accessibilityState={{ checked: ligado }}
      accessibilityLabel={rotulo}
      vibracao="selecao"
      onPress={() => onMudar(!ligado)}
      style={[estilos.chip, { backgroundColor: ligado ? cartela.marca : sobreCartao ? cartela.marcaSuave : cartela.superficie }, forte && { borderWidth: 2, borderColor: cartela.texto }]}
    >
      {ligado && forte ? <Icone nome="certo" tamanho={18} cor={cartela.sobreMarca} /> : null}
      <Texto variante="rotulo" tom={ligado ? 'sobreMarca' : 'texto'}>{rotulo}</Texto>
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 48, paddingHorizontal: 19, borderRadius: 24 },
});
