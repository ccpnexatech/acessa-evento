/**
 * Campo de texto. Rótulo sempre visível acima do campo, dica e erro em texto
 * ligados a ele e anunciados pelo leitor de tela.
 */
import { StyleSheet, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { estiloDeTipo } from '../../tipos.ts';
import { Texto } from '../base/Texto.tsx';
import { MensagemErro } from './MensagemErro.tsx';

export interface PropsCampo extends Omit<TextInputProps, 'style'> {
  readonly rotulo: string;
  readonly dica?: string;
  readonly erro?: string | null;
  readonly grande?: boolean;
  /** A pergunta já é o título da tela, logo acima: não repete o rótulo. O leitor de tela ouve o rótulo do mesmo jeito. */
  readonly rotuloNoTitulo?: boolean;
}

export function CampoTexto({ rotulo, dica, erro, grande = false, rotuloNoTitulo = false, ...resto }: PropsCampo) {
  const { cartela, fontes, modo } = useTema();
  const descricao = [dica, erro].filter(Boolean).join('. ');
  return (
    <View style={estilos.campo}>
      {rotuloNoTitulo ? null : <Texto variante="legenda" peso="500" style={estilos.rotulo}>{rotulo}</Texto>}
      {dica ? <Texto variante="legenda" tom="suave" style={estilos.rotulo}>{dica}</Texto> : null}
      <TextInput
        accessibilityLabel={rotulo}
        accessibilityHint={descricao || undefined}
        placeholderTextColor={cartela.textoSuave}
        selectionColor={cartela.marca}
        style={[
          estiloDeTipo(grande ? 'tituloGrande' : 'corpoGrande', fontes),
          estilos.entrada,
          grande && estilos.entradaGrande,
          {
            color: cartela.texto,
            backgroundColor: cartela.superficie,
            borderColor: erro ? cartela.erro : modo === 'alto-contraste' ? cartela.texto : 'transparent',
            borderWidth: 2,
          },
        ]}
        {...resto}
      />
      <MensagemErro texto={erro ?? null} />
    </View>
  );
}

const estilos = StyleSheet.create({
  campo: { gap: 8 },
  rotulo: { paddingHorizontal: 6 },
  entrada: { minHeight: 56, paddingHorizontal: 18, borderRadius: 22 },
  entradaGrande: { letterSpacing: 8, textAlign: 'center' },
});
