/**
 * Cores e medidas do botão por variante. Desabilitado fica no cinza suave;
 * no alto contraste, todo botão sem preenchimento ganha borda de 2 pt (AC3).
 */
import { StyleSheet } from 'react-native';
import { espaco, raio, tamanho } from '@acessa-evento/tokens';
import type { Cartela, Modo } from '../../cor/gerar.ts';

export type VarianteBotao = 'primario' | 'secundario' | 'texto' | 'perigo';

export function aparenciaDoBotao(variante: VarianteBotao, inativo: boolean, cartela: Cartela, modo: Modo) {
  const cheio = variante === 'primario' || variante === 'perigo';
  const fundo = variante === 'primario' ? cartela.marca : variante === 'perigo' ? cartela.erro : variante === 'secundario' ? cartela.marcaSuave : 'transparent';
  const corTexto = inativo && variante !== 'texto' ? cartela.textoSuave
    : variante === 'primario' ? cartela.sobreMarca
      : variante === 'perigo' ? (modo === 'escuro' ? cartela.fundo : cartela.superficie)
        : variante === 'secundario' ? cartela.sobreMarcaSuave : cartela.marcaForte;
  return {
    corTexto,
    fundo: inativo && variante !== 'texto' ? cartela.superficieSuave : fundo,
    borda: modo === 'alto-contraste' && !cheio ? { borderWidth: 2, borderColor: cartela.texto } : null,
  };
}

export const estilosDoBotao = StyleSheet.create({
  botao: { minHeight: tamanho.touchMin, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: espaco['2'], paddingHorizontal: espaco['4'], paddingVertical: espaco['2'], borderRadius: raio.pill, overflow: 'hidden' },
  cheio: { minHeight: tamanho.touchLg },
  rotulo: { flexShrink: 1 },
});
