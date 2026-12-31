/** Como foi? Uma nota em palavras e, se quiser, um recado. A organização lê sem saber de quem é. */
import { useState } from 'react';
import { View } from 'react-native';
import { Botao, CampoTexto, EstadoTela, MensagemErro, OpcaoRadio, Paragrafo, Tela } from '@acessa-evento/ui';
import { useEnvio } from '../../shared/hooks/useEnvio';
import type { ApiParticipacao } from '../../shared/participacao/api';

const NOTAS = [[5, 'Muito bom'], [4, 'Bom'], [3, 'Mais ou menos'], [2, 'Ruim'], [1, 'Muito ruim']] as const;

export function TelaOpiniao({ slug, api, onVoltar }: { readonly slug: string; readonly api: Pick<ApiParticipacao, 'opinar'>; readonly onVoltar: () => void }) {
  const [nota, setNota] = useState<number | null>(null);
  const [texto, setTexto] = useState('');
  const [enviada, setEnviada] = useState(false);
  const envio = useEnvio();
  const enviar = () => (nota ? void envio.enviar(async () => { await api.opinar(slug, nota, texto); setEnviada(true); }) : envio.setErro('Escolha como foi.'));
  if (enviada) {
    return (
      <Tela titulo="Obrigado" rodape={<Botao rotulo="Concluir" onPress={onVoltar} />}>
        <EstadoTela tipo="sucesso" titulo="A sua opinião ajuda o próximo evento" />
      </Tela>
    );
  }
  return (
    <Tela titulo="Como foi?" voltar={onVoltar} rodape={<Botao rotulo="Enviar" carregando={envio.enviando} rotuloCarregando="Enviando…" onPress={enviar} />}>
      <Paragrafo secundario>Quem organiza lê a resposta sem o seu nome.</Paragrafo>
      <View accessibilityRole="radiogroup" accessibilityLabel="Como foi" className="gap-2">
        {NOTAS.map(([valor, rotulo]) => <OpcaoRadio key={valor} rotulo={rotulo} marcado={valor === nota} onPress={() => setNota(valor)} />)}
      </View>
      <CampoTexto rotulo="Quer contar mais? (opcional)" value={texto} onChangeText={setTexto} multiline maxLength={500} />
      <MensagemErro texto={envio.erro} />
    </Tela>
  );
}
