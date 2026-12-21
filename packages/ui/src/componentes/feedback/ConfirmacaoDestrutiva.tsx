/**
 * Confirmação de ação que não se desfaz (sair com fila pendente, excluir a
 * conta). Diz o que acontece e o que se perde; o botão de cancelar vem
 * primeiro e é o foco inicial, para um toque errado não custar dados.
 */
import type { ReactNode } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { espaco, raio } from '@acessa-evento/tokens';
import { useTema } from '../../tema/ProvedorKit.tsx';
import { Botao } from '../acoes/Botao.tsx';
import { Texto, Titulo } from '../base/Texto.tsx';
import { useMargensSeguras } from '../estrutura/MargensSeguras.tsx';

export interface PropsConfirmacao {
  readonly visivel: boolean;
  readonly titulo: string;
  readonly mensagem: string;
  readonly rotuloConfirmar: string;
  readonly rotuloCancelar?: string;
  readonly onConfirmar: () => void;
  readonly onCancelar: () => void;
  readonly carregando?: boolean;
  readonly children?: ReactNode;
}

export function ConfirmacaoDestrutiva({ visivel, titulo, mensagem, rotuloConfirmar, rotuloCancelar = 'Cancelar', onConfirmar, onCancelar, carregando = false, children }: PropsConfirmacao) {
  const { cartela, modo, reduzirMovimento } = useTema();
  const margens = useMargensSeguras();
  return (
    <Modal visible={visivel} transparent animationType={reduzirMovimento ? 'none' : 'slide'} onRequestClose={onCancelar} statusBarTranslucent>
      <View style={[estilos.fundo, { backgroundColor: modo === 'escuro' ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.4)' }]}>
        <View
          accessibilityViewIsModal
          style={[estilos.folha, { backgroundColor: cartela.superficie, paddingBottom: margens.bottom + espaco['4'] }, modo === 'alto-contraste' && { borderWidth: 2, borderColor: cartela.texto }]}
        >
          <View style={[estilos.alca, { backgroundColor: cartela.bordaControle }]} />
          <Titulo nivel="secao">{titulo}</Titulo>
          <Texto variante="corpoGrande">{mensagem}</Texto>
          {children}
          <View style={estilos.acoes}>
            <Botao variante="secundario" rotulo={rotuloCancelar} onPress={onCancelar} desabilitado={carregando} />
            <Botao variante="perigo" rotulo={rotuloConfirmar} onPress={onConfirmar} carregando={carregando} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  fundo: { flex: 1, justifyContent: 'flex-end' },
  folha: { borderTopLeftRadius: raio.lg + 8, borderTopRightRadius: raio.lg + 8, padding: espaco['6'], gap: espaco['4'] },
  alca: { alignSelf: 'center', width: 32, height: 4, borderRadius: 2, marginBottom: espaco['2'] },
  acoes: { gap: espaco['3'] },
});
