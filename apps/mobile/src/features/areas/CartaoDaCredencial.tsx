/** Uma credencial com o QR que funciona sem internet; a cancelada aparece sem QR. */
import { View } from 'react-native';
import { DesenhoQr } from '../../shared/qr/DesenhoQr';
import { CartaoDeArea } from './CartaoDeArea';
import { linhasDaCredencial, nomeDaCategoria, tituloDaCredencial } from './credenciais';
import type { MinhaCredencial } from './modelo';

export function CartaoDaCredencial({ credencial, ladoDoQr }: { readonly credencial: MinhaCredencial; readonly ladoDoQr: number }) {
  return (
    <CartaoDeArea titulo={tituloDaCredencial(credencial)} linhas={linhasDaCredencial(credencial)}>
      {credencial.qr ? (
        <View className="items-center py-2">
          <DesenhoQr valor={credencial.qr} tamanho={ladoDoQr} rotulo={`QR da credencial de ${nomeDaCategoria(credencial)} no ${credencial.evento.nome}. Mostre na entrada.`} />
        </View>
      ) : null}
    </CartaoDeArea>
  );
}
