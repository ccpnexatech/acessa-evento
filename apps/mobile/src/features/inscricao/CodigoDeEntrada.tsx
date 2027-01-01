/** "Entrar": o código grande, o nome de quem vai e por onde entrar. O quadro é sempre branco: o leitor precisa do contraste. */
import { View } from 'react-native';
import { QR, Selo, Texto } from '@acessa-evento/ui';
import { horaCurta } from '../../shared/formato';
import { DesenhoQr } from '../../shared/qr/DesenhoQr';
import { PorOndeEntrar } from './CaminhoDoEvento';
import type { Ingresso } from './modelo';

const LADO = 262;

export function CodigoDeEntrada({ ingresso, lado = LADO }: { readonly ingresso: Ingresso; readonly lado?: number }) {
  const { checkin, evento, nome } = ingresso;
  return (
    <View className="flex-1 items-center justify-center px-5 py-6">
      <View className="rounded-bloco" style={{ backgroundColor: QR.fundo }}>
        <DesenhoQr valor={ingresso.qr} tamanho={lado} rotulo={`QR do ingresso de ${nome ?? 'participante'}. Mostre na entrada.`} />
      </View>
      <Texto variante="chamada" peso="700" centro className="mt-2">{nome ?? 'Complete seu nome no crachá'}</Texto>
      <View className="mt-3 items-center gap-2">
        {checkin ? <View accessibilityLiveRegion="polite"><Selo tom="sucesso" icone="sucesso" rotulo={`Você entrou às ${horaCurta(checkin.em)} · ${checkin.portao}`} /></View> : evento.portao ? <PorOndeEntrar portao={evento.portao} /> : null}
        <Texto variante="legenda" tom="suave">Funciona sem internet</Texto>
      </View>
    </View>
  );
}
