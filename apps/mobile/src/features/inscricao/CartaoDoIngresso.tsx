/**
 * O ingresso da pessoa: o desenho do evento em cima e, embaixo do picote, o QR
 * grande num quadro branco (o leitor do portão precisa do contraste) e o nome.
 */
import { useWindowDimensions, View } from 'react-native';
import { Aviso, Bilhete, Paragrafo, QR, Selo, Texto } from '@acessa-evento/ui';
import { avisoDaSituacao, bilheteDoEvento } from '../../shared/evento/bilhete';
import { horaCurta, periodo } from '../../shared/formato';
import { DesenhoQr } from '../../shared/qr/DesenhoQr';
import type { Ingresso } from './modelo';

const LADO_MAXIMO_DO_QR = 320;
const MARGENS_EM_VOLTA_DO_QR = 80;

export function CartaoDoIngresso({ ingresso }: { readonly ingresso: Ingresso }) {
  const { width: largura } = useWindowDimensions();
  const lado = Math.min(largura - MARGENS_EM_VOLTA_DO_QR, LADO_MAXIMO_DO_QR);
  const { evento, checkin } = ingresso;
  const mudanca = avisoDaSituacao(evento.situacao);
  return (
    <View className="gap-3">
      <Bilhete {...bilheteDoEvento(evento)} recortado />
      {mudanca ? <Aviso tom={evento.situacao === 'cancelado' ? 'erro' : 'aviso'} titulo={mudanca}>{evento.situacao === 'cancelado' ? 'Este evento não vai mais acontecer.' : 'O ingresso já vale para o novo dia.'}</Aviso> : null}
      <View className="items-center gap-3 rounded-cartao bg-superficie px-5 py-6 shadow-cartao">
        <Texto variante="titulo" accessibilityRole="header" centro>{evento.nome}</Texto>
        {checkin ? <View accessibilityLiveRegion="polite"><Selo tom="sucesso" icone="sucesso" rotulo={`Você entrou às ${horaCurta(checkin.em)}, no ${checkin.portao}`} /></View> : null}
        <View className="rounded-bloco p-2" style={{ backgroundColor: QR.fundo }}>
          <DesenhoQr valor={ingresso.qr} tamanho={lado} rotulo={`QR do ingresso de ${ingresso.nome ?? 'participante'}. Mostre na entrada.`} />
        </View>
        <Texto variante="tituloGrande" centro>{ingresso.nome ?? 'Complete seu nome no crachá'}</Texto>
        <Texto tom="suave">{ingresso.tipo}</Texto>
        <Texto tom="suave" centro>{`${periodo(evento.inicio, evento.fim)}, ${evento.local}`}</Texto>
        <Paragrafo secundario>Funciona sem internet</Paragrafo>
      </View>
    </View>
  );
}
