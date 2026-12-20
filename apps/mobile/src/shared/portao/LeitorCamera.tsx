/**
 * Câmera que lê o QR no portão (expo-camera). É o adaptador nativo da porta
 * `PropsLeitor`: os fluxos de credenciamento e de leitura por ponto recebem
 * o leitor por prop, então os testes usam um leitor falso, sem câmera.
 */
import { StyleSheet, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { espaco } from '@acessa-evento/tokens';
import { Botao, Paragrafo } from '@acessa-evento/ui';

/** Porta do leitor de QR. */
export interface PropsLeitor {
  /** Chamado uma vez por QR lido. */
  readonly onLer: (texto: string) => void;
}

export function LeitorCamera({ onLer }: PropsLeitor) {
  const [permissao, pedir] = useCameraPermissions();
  if (!permissao) return null;
  if (!permissao.granted) {
    return (
      <View style={estilos.pedido}>
        <Paragrafo>Para ler o QR dos ingressos, o app precisa da câmera.</Paragrafo>
        {permissao.canAskAgain
          ? <Botao rotulo="Permitir câmera" onPress={() => void pedir()} />
          : <Paragrafo secundario>A câmera está bloqueada nos ajustes do aparelho. Enquanto isso, use a busca pelo nome.</Paragrafo>}
      </View>
    );
  }
  return (
    <CameraView
      style={StyleSheet.absoluteFill}
      facing="back"
      barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
      onBarcodeScanned={({ data }) => onLer(data)}
      accessibilityLabel="Câmera lendo QR"
    />
  );
}

const estilos = StyleSheet.create({
  pedido: { flex: 1, justifyContent: 'center', gap: espaco['3'], padding: espaco['4'] },
});
