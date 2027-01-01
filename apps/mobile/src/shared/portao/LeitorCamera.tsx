/**
 * Câmera que lê o QR no portão (expo-camera). É o adaptador nativo da porta
 * `PropsLeitor`: os fluxos de credenciamento e de leitura por ponto recebem
 * o leitor por prop, então os testes usam um leitor falso, sem câmera.
 */
import { StyleSheet, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Botao, Paragrafo } from '@acessa-evento/ui';

/** Porta do leitor de QR. */
export interface PropsLeitor {
  /** Chamado uma vez por QR lido. */
  readonly onLer: (texto: string) => void;
  /** Luz do aparelho, para portão escuro. */
  readonly luz?: boolean;
}

export function LeitorCamera({ onLer, luz = false }: PropsLeitor) {
  const [permissao, pedir] = useCameraPermissions();
  if (!permissao) return null;
  if (!permissao.granted) {
    return (
      <View className="flex-1 justify-center gap-3 bg-fundo p-5">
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
      enableTorch={luz}
      barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
      onBarcodeScanned={({ data }) => onLer(data)}
      accessibilityLabel="Câmera lendo QR"
    />
  );
}
