/**
 * Ingresso no topo da Agenda com "Mostrar QR" (feature 03, "Valor em 3 segundos").
 * Com fonte grande, texto e botão empilham em vez de partir palavras (AC2).
 */
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { espaco, raio } from '@acessa-evento/tokens';
import { useTema } from '../../shared/tema/TemaProvider';
import { Botao, Icone, Texto } from '../../shared/ui/componentes';
import type { Ingresso } from './modelo';

export function AtalhoIngresso({ ingresso, onMostrar }: { ingresso: Ingresso; onMostrar: () => void }) {
  const { cartela: c, modo } = useTema();
  const { fontScale } = useWindowDimensions();
  const empilhar = fontScale >= 1.3;
  return (
    <View style={[estilos.cartao, empilhar && estilos.empilhado, { backgroundColor: c.marca }, modo === 'alto-contraste' && { borderWidth: 2, borderColor: c.texto }]}>
      <View style={estilos.texto}>
        <View style={estilos.linha}>
          <Icone nome="ingresso" cor={c.sobreMarca} />
          <Texto variante="rotulo" tom="sobreMarca">Seu ingresso</Texto>
        </View>
        <Texto variante="titulo" tom="sobreMarca">{ingresso.tipo}</Texto>
        <Texto tom="sobreMarca">{ingresso.checkin ? 'Check-in feito' : 'Funciona sem internet'}</Texto>
      </View>
      <View style={empilhar ? null : estilos.botao}>
        <Botao variante="secundario" icone="leitor" rotulo="Mostrar QR" onPress={onMostrar} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: { flexDirection: 'row', alignItems: 'center', gap: espaco['3'], padding: espaco['4'], borderRadius: raio.lg },
  empilhado: { flexDirection: 'column', alignItems: 'stretch' },
  texto: { flex: 1, gap: espaco['1'] },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espaco['2'] },
  botao: { flexShrink: 0 },
});
