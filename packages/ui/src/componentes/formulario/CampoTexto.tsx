/**
 * Campo de texto. Rótulo sempre visível acima do campo, dica e erro em texto
 * ligados a ele e anunciados pelo leitor de tela.
 */
import { StyleSheet, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import { espaco, raio, tamanho } from '@acessa-evento/tokens';
import { useTema } from '../../tema/ProvedorKit.tsx';
import { estiloDeTipo } from '../../tipos.ts';
import { Texto } from '../base/Texto.tsx';
import { MensagemErro } from './MensagemErro.tsx';

export interface PropsCampo extends Omit<TextInputProps, 'style'> {
  readonly rotulo: string;
  readonly dica?: string;
  readonly erro?: string | null;
  readonly grande?: boolean;
}

export function CampoTexto({ rotulo, dica, erro, grande = false, ...resto }: PropsCampo) {
  const { cartela, fontes, modo } = useTema();
  const descricao = [dica, erro].filter(Boolean).join('. ');
  return (
    <View style={estilos.campo}>
      <Texto variante="rotulo">{rotulo}</Texto>
      {dica ? <Texto variante="legenda" tom="suave">{dica}</Texto> : null}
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
            borderColor: erro ? cartela.erro : cartela.bordaControle,
            borderWidth: erro || modo === 'alto-contraste' ? 2 : 1,
          },
        ]}
        {...resto}
      />
      <MensagemErro texto={erro ?? null} />
    </View>
  );
}

const estilos = StyleSheet.create({
  campo: { gap: espaco['1'] },
  entrada: { minHeight: tamanho.touchLg, paddingHorizontal: espaco['4'], borderRadius: raio.md },
  entradaGrande: { letterSpacing: 8, textAlign: 'center' },
});
