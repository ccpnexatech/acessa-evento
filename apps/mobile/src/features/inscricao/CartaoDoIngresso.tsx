/**
 * O ingresso com o QR, como um ticket: faixa escura com o tipo e o evento,
 * o QR grande num quadro branco (o leitor do portão precisa do contraste),
 * o nome do crachá e o selo "Disponível sem internet".
 */
import { View, useWindowDimensions } from 'react-native';
import { Icone, QR, Selo, Texto, useTema } from '@acessa-evento/ui';
import { DesenhoQr } from '../../shared/qr/DesenhoQr';
import { horaCurta, periodo } from '../../shared/formato';
import type { Ingresso } from './modelo';

const LADO_MAXIMO_DO_QR = 320;
const MARGENS_EM_VOLTA_DO_QR = 64;

export function CartaoDoIngresso({ ingresso }: { readonly ingresso: Ingresso }) {
  const { cartela } = useTema();
  const { width: largura } = useWindowDimensions();
  const lado = Math.min(largura - MARGENS_EM_VOLTA_DO_QR, LADO_MAXIMO_DO_QR);
  return (
    <View className="overflow-hidden rounded-cartao bg-superficie shadow-cartao">
      <View className="items-center gap-1 bg-texto px-5 py-5">
        <Texto variante="rotulo" tom="fundo">{ingresso.tipo}</Texto>
        <Texto variante="titulo" tom="fundo" accessibilityRole="header" centro>{ingresso.evento.nome}</Texto>
      </View>
      <View className="items-center gap-3 px-5 pb-6 pt-5">
        {ingresso.checkin ? (
          <View accessibilityLiveRegion="polite">
            <Selo tom="sucesso" icone="sucesso" rotulo={`Check-in feito às ${horaCurta(ingresso.checkin.em)}, no ${ingresso.checkin.portao}`} />
          </View>
        ) : null}
        <View className="rounded-bloco p-2" style={{ backgroundColor: QR.fundo }}>
          <DesenhoQr valor={ingresso.qr} tamanho={lado} rotulo={`QR do ingresso de ${ingresso.nome ?? 'participante'}. Mostre na entrada.`} />
        </View>
        <Texto variante="tituloGrande" centro>{ingresso.nome ?? 'Complete seu nome no crachá'}</Texto>
        <Texto variante="corpoGrande" tom="suave" centro>{`${periodo(ingresso.evento.inicio, ingresso.evento.fim)} · ${ingresso.evento.local}`}</Texto>
        <View className="flex-row items-center gap-2 rounded-pilula bg-sucesso-suave px-4 py-2">
          <Icone nome="certo" cor={cartela.sucesso} tamanho={20} />
          <Texto variante="corpoForte" tom="sucesso">Disponível sem internet</Texto>
        </View>
      </View>
    </View>
  );
}
