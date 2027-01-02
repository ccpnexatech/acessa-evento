/** Linha de montar o evento: o ícone num círculo, o nome, o que já foi decidido e, à direita, uma palavra ou um sinal. */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Icone } from '../base/Icone.tsx';
import type { NomeIcone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

interface Props {
  readonly nome: string;
  readonly detalhe?: string;
  readonly icone?: NomeIcone;
  /** Círculo preto: já está feito, ou é a ação principal. */
  readonly cheio?: boolean;
  /** "Mudar", "Escolher": a palavra à direita. */
  readonly acao?: string;
  /** Um sinal no lugar da palavra: colocar, já colocado ou abrir. */
  readonly sinal?: 'mais' | 'certo' | 'seguir';
  readonly rotulo?: string;
  /** A linha liga e desliga: o leitor de tela diz o estado. */
  readonly ligada?: boolean;
  readonly onPress: () => void;
}

export function LinhaComSinal({ nome, detalhe, icone, cheio = false, acao, sinal, rotulo, ligada, onPress }: Props) {
  const { cartela } = useTema();
  const circuloCheio = sinal === 'certo' || (sinal === 'mais' && ligada === undefined);
  return (
    <Tocavel firme accessibilityRole={ligada === undefined ? 'button' : 'switch'} {...(ligada === undefined ? {} : { accessibilityState: { checked: ligada } })} onPress={onPress}
      accessibilityLabel={rotulo ?? [nome, detalhe, acao].filter(Boolean).join(', ')} style={[estilos.linha, detalhe && estilos.comDetalhe, !icone && estilos.semIcone]}>
      {icone ? <View style={[estilos.circulo, { backgroundColor: cheio ? cartela.marca : cartela.marcaSuave }]}><Icone nome={icone} tamanho={21} traco={cheio ? 2.4 : 1.8} cor={cheio ? cartela.sobreMarca : cartela.texto} /></View> : null}
      <View style={estilos.meio}><Texto variante="corpoForte">{nome}</Texto>{detalhe ? <Texto variante="legenda" tom="suave">{detalhe}</Texto> : null}</View>
      {acao ? <Texto variante="legenda" peso="500" tom="suave">{acao}</Texto> : null}
      {sinal === 'seguir' ? <Icone nome="seguir" tamanho={18} traco={2} /> : null}
      {sinal === 'mais' || sinal === 'certo' ? <View style={[estilos.sinal, { backgroundColor: circuloCheio ? cartela.marca : cartela.marcaSuave }]}><Icone nome={sinal} tamanho={18} traco={2.2} cor={circuloCheio ? cartela.sobreMarca : cartela.texto} /></View> : null}
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  comDetalhe: { minHeight: 66 },
  linha: { minHeight: 62, paddingVertical: 10, paddingLeft: 14, paddingRight: 16, flexDirection: 'row', alignItems: 'center', gap: 13 },
  semIcone: { paddingLeft: 20 },
  circulo: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  meio: { flex: 1, gap: 2 },
  sinal: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
