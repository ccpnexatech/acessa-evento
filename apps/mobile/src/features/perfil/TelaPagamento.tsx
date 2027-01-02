/** Pagamento: os recibos de cada ingresso. Cartão guardado só quando houver cobrança de verdade (ADR 0060). */
import { View } from 'react-native';
import { Bloco, Icone, Paragrafo, Secao, Tela, Texto } from '@acessa-evento/ui';
import { diaEMes } from '../../shared/evento/datas';
import { reaisCurto } from '../../shared/formato';

export interface Recibo { readonly id: string; readonly evento: string; readonly em: string; readonly valorCentavos: number; readonly cancelado: boolean }

interface Props { readonly recibos: readonly Recibo[]; readonly hoje: string; readonly onVoltar: () => void }

function LinhaDoRecibo({ recibo: { evento, em, valorCentavos, cancelado }, hoje }: { readonly recibo: Recibo; readonly hoje: string }) {
  const valor = valorCentavos ? reaisCurto(valorCentavos) : 'De graça';
  const detalhe = cancelado ? 'O evento foi cancelado' : diaEMes(em.slice(0, 10), hoje);
  return (
    <View accessible accessibilityLabel={`${evento}, ${detalhe}, ${valor}`} className="min-h-[68px] flex-row items-center gap-[13px] px-[14px] py-3">
      <View className="h-[42px] w-[42px] items-center justify-center rounded-pilula bg-marca-suave"><Icone nome="recibo" tamanho={21} /></View>
      <View className="flex-1 gap-0.5"><Texto variante="corpoForte">{evento}</Texto><Texto variante="legenda" tom="suave">{detalhe}</Texto></View>
      <Texto variante="rotulo" peso="600">{valor}</Texto>
    </View>
  );
}

export function TelaPagamento({ recibos, hoje, onVoltar }: Props) {
  return (
    <Tela titulo="Pagamento" voltar={onVoltar}>
      {recibos.length ? <Secao titulo="Recibos"><Bloco>{recibos.map((recibo) => <LinhaDoRecibo key={recibo.id} recibo={recibo} hoje={hoje} />)}</Bloco></Secao> : <Paragrafo secundario>Os recibos dos seus ingressos ficam guardados aqui.</Paragrafo>}
      <Texto variante="legenda" tom="suave" className="px-1.5">O Pix não precisa de cadastro. Nesta versão o pagamento ainda é um teste, e nenhum cartão é guardado.</Texto>
    </Tela>
  );
}
