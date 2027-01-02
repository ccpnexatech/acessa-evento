/** O fim da conversa: respostas prontas para quem está com pressa, o campo e o botão de mandar. */
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { estiloDeTipo } from '../../tipos.ts';
import { Icone } from '../base/Icone.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { FileiraDeOpcoes } from '../formulario/FileiraDeOpcoes.tsx';
import { MensagemErro } from '../formulario/MensagemErro.tsx';

interface Props { readonly prontas: readonly string[]; readonly erro: string | null; readonly mandando: boolean; readonly aoMandar: (texto: string) => Promise<boolean> }

export function EscritaDaConversa({ prontas, erro, mandando, aoMandar }: Props) {
  const { cartela, fontes, modo } = useTema();
  const [texto, setTexto] = useState('');
  const pronto = Boolean(texto.trim()) && !mandando;
  const mandar = () => { if (pronto) void aoMandar(texto.trim()).then((foi) => { if (foi) setTexto(''); }); };
  return (
    <View style={estilos.fim}>
      {prontas.length ? <FileiraDeOpcoes rotulo="Mensagens prontas" opcoes={prontas.map((frase) => ({ valor: frase, rotulo: frase }))} escolhidas={[]} aoTocar={(frase) => void aoMandar(frase)} cinza /> : null}
      <MensagemErro texto={erro} />
      <View style={[estilos.campo, { backgroundColor: cartela.superficie }, modo === 'alto-contraste' && { borderWidth: 2, borderColor: cartela.texto }]}>
        <TextInput accessibilityLabel="Mensagem" placeholder="Mensagem" placeholderTextColor={cartela.textoSuave} selectionColor={cartela.marca} value={texto} onChangeText={setTexto} onSubmitEditing={mandar} returnKeyType="send" maxLength={500} submitBehavior="submit"
          style={[estiloDeTipo('corpoGrande', fontes), estilos.entrada, { color: cartela.texto }]} />
        <Tocavel accessibilityRole="button" accessibilityLabel="Mandar" accessibilityState={{ disabled: !pronto }} disabled={!pronto} vibracao="leve" onPress={mandar} style={[estilos.mandar, { backgroundColor: pronto ? cartela.marca : cartela.marcaSuave }]}>
          <Icone nome="subir" tamanho={22} cor={pronto ? cartela.sobreMarca : cartela.textoSuave} />
        </Tocavel>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  fim: { gap: 12, paddingHorizontal: 20 },
  campo: { flexDirection: 'row', alignItems: 'center', minHeight: 62, paddingLeft: 24, paddingRight: 6, borderRadius: 31, boxShadow: '0 8px 24px rgba(20, 20, 30, 0.08)' },
  entrada: { flex: 1, minHeight: 50 },
  mandar: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
});
