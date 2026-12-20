/**
 * Aba Ingresso: QR assinado que funciona sem internet (feature 04,
 * "Mostrar o ingresso sem internet"). Com o QR na tela, o brilho vai ao
 * máximo e volta ao sair; a porta `aumentarBrilho` vem da rota.
 */
import { useEffect, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { AbasEmPilula, Botao, Carregando, EstadoTela, Icone, MensagemErro, QR, Selo, Tela, Texto, useTema } from '@acessa-evento/ui';
import { espaco, raio } from '@acessa-evento/tokens';
import { DesenhoQr } from '../../shared/qr/DesenhoQr';
import { useIngressos } from './ProvedorIngressos';
import type { Ingresso } from './modelo';
import { horaCurta, periodo } from '../../shared/formato';

/** Devolve a função que restaura o brilho anterior. */
export type AumentarBrilho = () => () => void;


function CartaoIngresso({ ingresso: i }: { ingresso: Ingresso }) {
  const { cartela: c, modo } = useTema();
  const { width } = useWindowDimensions();
  const lado = Math.min(width - espaco['4'] * 4, 320);
  return (
    <View style={[estilos.cartao, { backgroundColor: c.superficie, borderColor: modo === 'alto-contraste' ? c.texto : c.borda }]}>
      <View style={[estilos.faixa, { backgroundColor: c.marca }]}>
        <Texto variante="rotulo" tom="sobreMarca">{i.tipo}</Texto>
        <Texto variante="titulo" tom="sobreMarca" accessibilityRole="header" centro>{i.evento.nome}</Texto>
      </View>
      {i.checkin ? (
        <View accessibilityLiveRegion="polite">
          <Selo tom="sucesso" icone="sucesso" rotulo={`Check-in feito às ${horaCurta(i.checkin.em)}, no ${i.checkin.portao}`} />
        </View>
      ) : null}
      <View style={estilos.qr}>
        <DesenhoQr valor={i.qr} tamanho={lado} rotulo={`QR do ingresso de ${i.nome ?? 'participante'}. Mostre na entrada.`} />
      </View>
      <Texto variante="tituloGrande" centro>{i.nome ?? 'Complete seu nome no crachá'}</Texto>
      <Texto variante="corpoGrande" tom="suave" centro>{`${periodo(i.evento.inicio, i.evento.fim)} · ${i.evento.local}`}</Texto>
      <View style={estilos.offline}>
        <Icone nome="certo" cor={c.marcaForte} tamanho={20} />
        <Texto variante="corpoForte" tom="forte">Disponível sem internet</Texto>
      </View>
    </View>
  );
}

interface Props {
  readonly onVerEventos: () => void;
  readonly aumentarBrilho?: AumentarBrilho;
}

export function TelaIngressos({ onVerEventos, aumentarBrilho }: Props) {
  const { ingressos, carregando, offline } = useIngressos();
  const temQr = ingressos.length > 0;
  // Com vários ingressos, um QR por vez: o escolhido nas abas, grande e fácil de ler no portão.
  const [escolhido, setEscolhido] = useState<string | undefined>();

  useEffect(() => {
    if (!temQr || !aumentarBrilho) return undefined;
    return aumentarBrilho();
  }, [temQr, aumentarBrilho]);

  if (carregando && !temQr) {
    return (
      <Tela titulo="Ingresso">
        <Carregando rotulo="Carregando seus ingressos" />
      </Tela>
    );
  }
  if (!temQr) {
    return (
      <Tela titulo="Ingresso">
        {offline ? <MensagemErro tom="info" texto="Sem internet. Não conseguimos conferir seus ingressos agora." /> : null}
        <EstadoTela tipo="vazio" titulo="Você ainda não tem ingresso." texto="Escolha um evento para se inscrever. O ingresso aparece aqui e funciona sem internet." />
        <Botao rotulo="Ver eventos" onPress={onVerEventos} />
      </Tela>
    );
  }
  const mostrado = ingressos.find((ingresso) => ingresso.id === escolhido) ?? ingressos[0];
  return (
    <Tela titulo={ingressos.length === 1 ? 'Ingresso' : 'Ingressos'}>
      {offline ? <MensagemErro tom="info" texto="Sem internet. Seu ingresso continua valendo." /> : null}
      {ingressos.length > 1 ? (
        <AbasEmPilula
          rotulo="Seus ingressos"
          opcoes={ingressos.map((ingresso) => ({ valor: ingresso.id, rotulo: ingresso.evento.nome }))}
          escolhida={mostrado?.id ?? ''}
          aoEscolher={setEscolhido}
        />
      ) : null}
      {mostrado ? <CartaoIngresso key={mostrado.id} ingresso={mostrado} /> : null}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  cartao: { borderRadius: raio.lg, borderWidth: 1, gap: espaco['3'], alignItems: 'center', paddingBottom: espaco['4'], overflow: 'hidden' },
  faixa: { alignSelf: 'stretch', alignItems: 'center', gap: espaco['1'], padding: espaco['4'] },
  qr: { padding: espaco['2'], backgroundColor: QR.fundo, borderRadius: raio.md },
  offline: { flexDirection: 'row', alignItems: 'center', gap: espaco['2'] },
});
