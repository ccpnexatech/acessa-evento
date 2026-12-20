/**
 * Botão do kit. Alvo de 48 pt (56 nos cheios), texto centralizado mesmo em
 * duas linhas, nome dito pelo leitor de tela igual ao escrito na tela.
 * "Ocupado" só é anunciado enquanto carrega (relatório AC1): fora disso o
 * estado nem é enviado, para o TalkBack não ler "busy" depois de um erro.
 * No alto contraste, todo botão sem preenchimento ganha borda de 2 pt (AC3).
 */
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { espaco, raio, tamanho } from '@acessa-evento/tokens';
import { useTema } from '../../tema/ProvedorKit.tsx';
import { Icone } from '../base/Icone.tsx';
import type { NomeIcone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

export interface PropsBotao {
  readonly rotulo: string;
  readonly onPress: () => void;
  readonly variante?: 'primario' | 'secundario' | 'texto' | 'perigo';
  readonly carregando?: boolean;
  readonly rotuloCarregando?: string;
  readonly desabilitado?: boolean;
  readonly icone?: NomeIcone;
  /** Dica falada depois do nome ("Abre o WhatsApp"). */
  readonly dica?: string;
  readonly testID?: string;
}

export function Botao({ rotulo, onPress, variante = 'primario', carregando = false, rotuloCarregando, desabilitado = false, icone, dica, testID }: PropsBotao) {
  const { cartela, modo } = useTema();
  const inativo = desabilitado || carregando;
  const cheio = variante === 'primario' || variante === 'perigo';
  const fundo = variante === 'primario' ? cartela.marca : variante === 'perigo' ? cartela.erro : variante === 'secundario' ? cartela.marcaSuave : 'transparent';
  const corTexto = inativo && variante !== 'texto' ? cartela.textoSuave
    : variante === 'primario' ? cartela.sobreMarca
      : variante === 'perigo' ? (modo === 'escuro' ? cartela.fundo : cartela.superficie)
        : variante === 'secundario' ? cartela.sobreMarcaSuave : cartela.marcaForte;
  const texto = carregando ? (rotuloCarregando ?? rotulo) : rotulo;
  const borda = modo === 'alto-contraste' && !cheio ? { borderWidth: 2, borderColor: cartela.texto } : null;
  return (
    <Tocavel
      accessibilityRole="button"
      accessibilityLabel={texto}
      accessibilityState={carregando ? { disabled: true, busy: true } : { disabled: inativo }}
      {...(dica ? { accessibilityHint: dica } : {})}
      {...(testID ? { testID } : {})}
      disabled={inativo}
      vibracao={variante === 'texto' ? undefined : 'leve'}
      onPress={onPress}
      style={({ pressed }) => [
        estilos.botao,
        variante !== 'texto' && estilos.cheio,
        { backgroundColor: inativo && variante !== 'texto' ? cartela.superficieSuave : fundo, opacity: pressed ? 0.88 : 1 },
        borda,
      ]}
    >
      {carregando ? <ActivityIndicator color={corTexto} accessibilityElementsHidden importantForAccessibility="no" /> : null}
      {!carregando && icone ? <Icone nome={icone} cor={corTexto} tamanho={20} /> : null}
      <View style={estilos.rotulo}>
        <Texto variante="corpoForte" peso="700" centro style={{ color: corTexto }}>{texto}</Texto>
      </View>
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  botao: { minHeight: tamanho.touchMin, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: espaco['2'], paddingHorizontal: espaco['4'], paddingVertical: espaco['2'], borderRadius: raio.pill, overflow: 'hidden' },
  cheio: { minHeight: tamanho.touchLg },
  rotulo: { flexShrink: 1 },
});
