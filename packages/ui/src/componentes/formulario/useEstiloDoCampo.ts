/** Como o campo aparece: a letra no tamanho que a pessoa escolheu, a cor do fundo e a borda, que fica vermelha no erro. */
import { StyleSheet } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { ESCALA_DA_LETRA } from '../../tema/resolucao.ts';
import { estiloDeTipo } from '../../tipos.ts';
import { aumentar } from '../base/tamanhoDaLetra.ts';

interface Jeito { readonly erro: boolean; readonly grande: boolean; readonly cinza: boolean; readonly longo: boolean }

export function useEstiloDoCampo({ erro, grande, cinza, longo }: Jeito) {
  const { cartela, fontes, letra, modo } = useTema();
  const tipo = [estiloDeTipo(grande ? 'tituloGrande' : 'campo', fontes), longo && estilos.letraLonga];
  const borda = erro ? cartela.erro : modo === 'alto-contraste' ? cartela.texto : 'transparent';
  return [tipo, aumentar(tipo, ESCALA_DA_LETRA[letra]), estilos.entrada, grande && estilos.grande, longo && estilos.longa, { color: cartela.texto, backgroundColor: cinza ? cartela.marcaSuave : cartela.superficie, borderColor: borda }];
}

const estilos = StyleSheet.create({
  entrada: { borderWidth: 2, minHeight: 60, paddingHorizontal: 20, borderRadius: 22 },
  letraLonga: { fontSize: 17, lineHeight: 25 },
  longa: { minHeight: 200, paddingVertical: 18, textAlignVertical: 'top' },
  grande: { letterSpacing: 8, textAlign: 'center' },
});
