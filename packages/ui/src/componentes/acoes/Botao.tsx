/**
 * Botão do kit. Alvo de 48 pt (56 nos cheios), texto centralizado mesmo em
 * duas linhas, nome dito pelo leitor de tela igual ao escrito na tela.
 * "Ocupado" só é anunciado enquanto carrega (relatório AC1): fora disso o
 * estado nem é enviado, para o TalkBack não ler "busy" depois de um erro.
 * As cores de cada variante ficam em aparenciaDoBotao.ts.
 */
import { ActivityIndicator, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Icone } from '../base/Icone.tsx';
import type { NomeIcone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { aparenciaDoBotao, estilosDoBotao } from './aparenciaDoBotao.ts';
import type { VarianteBotao } from './aparenciaDoBotao.ts';

export interface PropsBotao {
  readonly rotulo: string;
  readonly onPress: () => void;
  readonly variante?: VarianteBotao;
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
  const soTexto = variante === 'texto' || variante === 'textoPerigo';
  const { corTexto, fundo, borda } = aparenciaDoBotao(variante, inativo, cartela, modo);
  const texto = carregando ? (rotuloCarregando ?? rotulo) : rotulo;
  return (
    <Tocavel
      accessibilityRole="button"
      accessibilityLabel={texto}
      accessibilityState={carregando ? { disabled: true, busy: true } : { disabled: inativo }}
      {...(dica ? { accessibilityHint: dica } : {})}
      {...(testID ? { testID } : {})}
      disabled={inativo}
      vibracao={soTexto ? undefined : 'leve'}
      onPress={onPress}
      style={({ pressed }) => [
        estilosDoBotao.botao,
        !soTexto && estilosDoBotao.cheio,
        { backgroundColor: fundo, opacity: pressed ? 0.88 : 1 },
        borda,
      ]}
    >
      {carregando ? <ActivityIndicator color={corTexto} accessibilityElementsHidden importantForAccessibility="no" /> : null}
      {!carregando && icone ? <Icone nome={icone} cor={corTexto} tamanho={20} /> : null}
      <View style={estilosDoBotao.rotulo}>
        <Texto variante="subtitulo" {...(soTexto ? { peso: '500' as const } : {})} centro style={{ color: corTexto }}>{texto}</Texto>
      </View>
    </Tocavel>
  );
}

