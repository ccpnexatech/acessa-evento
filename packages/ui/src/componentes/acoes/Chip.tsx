/**
 * Chip de filtro (role togglebutton): pílula com texto, ícone opcional e um
 * certo quando ligado. Ligado muda fundo, borda e ícone, nunca só a cor.
 */
import { StyleSheet } from 'react-native';
import { espaco, raio, tamanho } from '@acessa-evento/tokens';
import { useTema } from '../../tema/ProvedorKit.tsx';
import { Icone } from '../base/Icone.tsx';
import type { NomeIcone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

export interface PropsChip {
  readonly rotulo: string;
  readonly ligado: boolean;
  readonly onMudar: (ligado: boolean) => void;
  readonly icone?: NomeIcone;
}

export function Chip({ rotulo, ligado, onMudar, icone }: PropsChip) {
  const { cartela: c, modo } = useTema();
  return (
    <Tocavel
      accessibilityRole="togglebutton"
      accessibilityState={{ checked: ligado }}
      accessibilityLabel={rotulo}
      vibracao="selecao"
      onPress={() => onMudar(!ligado)}
      style={[
        estilos.chip,
        { backgroundColor: ligado ? c.marcaSuave : c.superficie, borderColor: ligado ? c.marca : c.bordaControle },
        modo === 'alto-contraste' && { borderWidth: 2, borderColor: c.texto },
      ]}
    >
      {ligado ? <Icone nome="certo" tamanho={18} cor={c.sobreMarcaSuave} /> : icone ? <Icone nome={icone} tamanho={18} cor={c.textoSuave} /> : null}
      <Texto variante="corpoForte" style={{ color: ligado ? c.sobreMarcaSuave : c.texto }}>{rotulo}</Texto>
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: espaco['1'], minHeight: tamanho.touchMin, paddingHorizontal: espaco['4'], borderRadius: raio.pill, borderWidth: 1 },
});
