/** O primeiro evento de cada pessoa passa por uma conferência: a página inteira diz isso e quando abre (ADR 0058). */
import { ScrollView, View } from 'react-native';
import { arteDoEvento, ARTES, BarraDoTopo, Bloco, BotaoDaAbertura, Icone, Texto, useMargensSeguras, useTema } from '@acessa-evento/ui';
import type { EventoConduzido } from './modelo';

const Passo = ({ feito, titulo, texto }: { readonly feito: boolean; readonly titulo: string; readonly texto: string }) => {
  const { cartela } = useTema();
  return (
    <View accessible className="min-h-[68px] flex-row items-center gap-[13px] px-[14px] py-3">
      <View className={`h-[42px] w-[42px] items-center justify-center rounded-pilula ${feito ? 'bg-marca' : 'bg-marca-suave'}`}><Icone nome={feito ? 'certo' : 'hora'} tamanho={21} cor={feito ? cartela.sobreMarca : cartela.texto} /></View>
      <View className="flex-1"><Texto variante="corpoForte">{titulo}</Texto><Texto variante="legenda" tom="suave">{texto}</Texto></View>
    </View>
  );
};

export function EmConferencia({ evento, onContinuar, onVoltar }: { readonly evento: EventoConduzido; readonly onContinuar: () => void; readonly onVoltar: () => void }) {
  const margens = useMargensSeguras();
  const { fundo, texto } = ARTES[arteDoEvento(evento.arte, evento.tipo)];
  return (
    <View className="flex-1" style={{ backgroundColor: fundo }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end', gap: 16, paddingTop: margens.top + 72, paddingHorizontal: 20, paddingBottom: Math.max(margens.bottom, 12) + 8 }}>
        <View className="flex-1 justify-center gap-4 px-1 py-8">
          <Texto variante="cartaz" accessibilityRole="header" style={{ color: texto }}>{`${evento.nome} está quase abrindo`}</Texto>
          <Texto variante="corpoGrande" style={{ color: texto }}>A gente confere só o primeiro evento de cada pessoa. Os próximos abrem na hora.</Texto>
        </View>
        <Bloco>
          <Passo feito titulo="Pedido recebido" texto="Você não precisa fazer mais nada" />
          <Passo feito={false} titulo="O evento existe" texto="Estamos olhando o dia e o lugar" />
        </Bloco>
        <BotaoDaAbertura cheio branco rotulo="Continuar montando" onPress={onContinuar} />
      </ScrollView>
      <BarraDoTopo semFaixa voltar={onVoltar} rotuloVoltar="Voltar" />
    </View>
  );
}
