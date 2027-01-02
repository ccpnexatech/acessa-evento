/**
 * Cores e medidas do botão por variante. Desabilitado fica no cinza suave;
 * no alto contraste, todo botão sem preenchimento ganha borda de 2 pt (AC3).
 */
import { StyleSheet } from 'react-native';
import type { Cartela, Modo } from '../../cor/gerar.ts';

export type VarianteBotao = 'primario' | 'secundario' | 'texto' | 'textoPerigo' | 'perigo' | 'claro';

export function aparenciaDoBotao(variante: VarianteBotao, inativo: boolean, cartela: Cartela, modo: Modo) {
  const cheio = variante === 'primario' || variante === 'perigo' || variante === 'claro';
  const fundo = variante === 'claro' ? '#ffffff' : variante === 'primario' ? cartela.marca : variante === 'perigo' ? cartela.erro : variante === 'secundario' ? cartela.superficieSuave : 'transparent';
  const semFundo = variante === 'texto' || variante === 'textoPerigo';
  const corTexto = inativo && !semFundo ? cartela.textoSuave
    : variante === 'claro' ? '#111113' : variante === 'primario' ? cartela.sobreMarca
      : variante === 'perigo' ? (modo === 'escuro' ? cartela.fundo : cartela.superficie)
        : variante === 'secundario' ? cartela.sobreMarcaSuave : variante === 'textoPerigo' ? cartela.erro : cartela.marcaForte;
  return {
    corTexto,
    fundo: inativo && !semFundo ? cartela.superficieSuave : fundo,
    borda: modo === 'alto-contraste' && !cheio ? { borderWidth: 2, borderColor: cartela.texto } : null,
  };
}

export const estilosDoBotao = StyleSheet.create({
  botao: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 28, overflow: 'hidden' },
  cheio: { minHeight: 56 },
  rotulo: { flexShrink: 1 },
});
