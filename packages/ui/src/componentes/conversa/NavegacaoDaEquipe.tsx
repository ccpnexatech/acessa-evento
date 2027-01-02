/** As duas telas de quem está na portaria, numa pílula: a câmera e os chamados, com quantas pessoas esperam. */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Icone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { Transita } from '../movimento/Transita.tsx';
import { SOCORRO } from './cores.ts';

const TELAS = [{ valor: 'portaria', rotulo: 'Portaria', icone: 'leitor' }, { valor: 'chamados', rotulo: 'Chamados', icone: 'conversa' }] as const;
export type TelaDaEquipe = (typeof TELAS)[number]['valor'];

export function NavegacaoDaEquipe({ tela, esperando, aoTrocar }: { readonly tela: TelaDaEquipe; readonly esperando: number; readonly aoTrocar: (tela: TelaDaEquipe) => void }) {
  const { cartela, modo } = useTema();
  const forte = modo === 'alto-contraste';
  const quantos = esperando ? `, ${esperando} esperando` : '';
  return (
    <View accessibilityRole="tablist" accessibilityLabel="Equipe" style={[estilos.pilula, { backgroundColor: cartela.superficie }, forte && { borderWidth: 2, borderColor: cartela.texto }]}>
      <Transita muda={['transform']} duracao={460} curva="pilula" style={[estilos.fundo, { backgroundColor: forte ? cartela.marca : cartela.superficieSuave, transform: [{ translateX: tela === 'chamados' ? 68 : 0 }] }]} />
      {TELAS.map(({ valor, rotulo, icone }) => (
        <Tocavel key={valor} accessibilityRole="tab" accessibilityLabel={valor === 'chamados' ? `${rotulo}${quantos}` : rotulo} accessibilityState={{ selected: tela === valor }} vibracao="selecao" onPress={() => aoTrocar(valor)} style={estilos.botao}>
          <Icone nome={icone} tamanho={24} cor={tela === valor ? (forte ? cartela.sobreMarca : cartela.texto) : cartela.textoSuave} />
          {valor === 'chamados' && esperando ? <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={estilos.conta}><Texto variante="legenda" peso="700" centro teto={1} style={{ color: SOCORRO.texto, fontSize: 13, lineHeight: 22 }}>{String(esperando)}</Texto></View> : null}
        </Tocavel>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  pilula: { flexDirection: 'row', justifyContent: 'space-between', width: 140, height: 72, padding: 10, borderRadius: 36, boxShadow: '0 10px 30px rgba(20, 20, 30, 0.14)' },
  fundo: { position: 'absolute', left: 10, top: 10, width: 52, height: 52, borderRadius: 26 },
  botao: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  conta: { position: 'absolute', right: -2, top: -4, minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 5, backgroundColor: SOCORRO.fundo },
});
