/** Contar que algo está errado num evento. A organização não fica sabendo quem contou. */
import { useState } from 'react';
import { View } from 'react-native';
import { Botao, CampoTexto, EstadoTela, MensagemErro, OpcaoRadio, Paragrafo, Tela } from '@acessa-evento/ui';
import { useEnvio } from '../../shared/hooks/useEnvio';
import type { ApiParticipacao, MotivoDaDenuncia } from '../../shared/participacao/api';

const MOTIVOS: readonly { readonly valor: MotivoDaDenuncia; readonly rotulo: string }[] = [
  { valor: 'nao_existe', rotulo: 'O evento não existe' },
  { valor: 'acessibilidade_falsa', rotulo: 'Não tem a acessibilidade que promete' },
  { valor: 'ofensivo', rotulo: 'É ofensivo' },
  { valor: 'preco_errado', rotulo: 'O preço não é esse' },
  { valor: 'outro', rotulo: 'Outra coisa' },
];

export function TelaDenunciar({ slug, api, onVoltar }: { readonly slug: string; readonly api: Pick<ApiParticipacao, 'denunciar'>; readonly onVoltar: () => void }) {
  const [motivo, setMotivo] = useState<MotivoDaDenuncia | null>(null);
  const [detalhe, setDetalhe] = useState('');
  const [enviada, setEnviada] = useState(false);
  const envio = useEnvio();
  const enviar = () => (motivo ? void envio.enviar(async () => { await api.denunciar(slug, motivo, detalhe); setEnviada(true); }) : envio.setErro('Escolha o que está errado.'));
  if (enviada) {
    return (
      <Tela titulo="Recebemos" rodape={<Botao rotulo="Voltar para o evento" onPress={onVoltar} />}>
        <EstadoTela tipo="sucesso" titulo="Obrigado por contar" texto="Uma pessoa do Picote vai olhar o evento." />
      </Tela>
    );
  }
  return (
    <Tela titulo="O que está errado?" voltar={onVoltar} rodape={<Botao rotulo="Enviar" carregando={envio.enviando} rotuloCarregando="Enviando…" onPress={enviar} />}>
      <Paragrafo secundario>Quem organiza não fica sabendo que foi você.</Paragrafo>
      <View accessibilityRole="radiogroup" accessibilityLabel="O que está errado" className="gap-2">
        {MOTIVOS.map((opcao) => <OpcaoRadio key={opcao.valor} rotulo={opcao.rotulo} marcado={opcao.valor === motivo} onPress={() => setMotivo(opcao.valor)} />)}
      </View>
      <CampoTexto rotulo="Quer explicar? (opcional)" value={detalhe} onChangeText={setDetalhe} multiline maxLength={500} />
      <MensagemErro texto={envio.erro} />
    </Tela>
  );
}
