/**
 * Desenha um QR com Views, sem SVG nem imagem. A geração da matriz usa
 * qrcode-generator (sem dependências), isolada aqui.
 * Fundo branco e margem de 4 módulos em qualquer tema: leitores precisam disso.
 */
import { useMemo } from 'react';
import { View } from 'react-native';
import { QR } from '@acessa-evento/ui';
import qrcode from 'qrcode-generator';

export function matrizQr(texto: string): boolean[][] {
  const codigo = qrcode(0, 'M');
  codigo.addData(texto, 'Byte');
  codigo.make();
  const lado = codigo.getModuleCount();
  return Array.from({ length: lado }, (_, linha) => Array.from({ length: lado }, (_, coluna) => codigo.isDark(linha, coluna)));
}

/** Junta módulos escuros vizinhos da mesma linha num só retângulo. */
export function faixas(linha: readonly boolean[]): { inicio: number; tamanho: number }[] {
  const faixasDaLinha: { inicio: number; tamanho: number }[] = [];
  let inicio = -1;
  linha.forEach((escuro, indice) => {
    if (escuro && inicio < 0) inicio = indice;
    if ((!escuro || indice === linha.length - 1) && inicio >= 0) {
      const fim = escuro ? indice + 1 : indice;
      faixasDaLinha.push({ inicio, tamanho: fim - inicio });
      inicio = -1;
    }
  });
  return faixasDaLinha;
}

interface Props {
  readonly valor: string;
  readonly tamanho: number;
  readonly rotulo: string;
}

const MARGEM = 4;

export function DesenhoQr({ valor, tamanho, rotulo }: Props) {
  const matriz = useMemo(() => matrizQr(valor), [valor]);
  const modulo = tamanho / (matriz.length + MARGEM * 2);
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={rotulo}
      style={{ width: tamanho, height: tamanho, backgroundColor: QR.fundo, padding: modulo * MARGEM }}
    >
      {matriz.map((linha, indice) => (
        <View key={indice} style={{ height: modulo, flexDirection: 'row' }}>
          {faixas(linha).map((faixa) => (
            <View key={faixa.inicio} style={{ position: 'absolute', left: faixa.inicio * modulo, width: faixa.tamanho * modulo, height: modulo, backgroundColor: QR.modulo }} />
          ))}
        </View>
      ))}
    </View>
  );
}
