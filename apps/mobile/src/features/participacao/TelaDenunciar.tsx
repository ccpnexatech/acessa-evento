/** Contar que algo está errado num evento. A organização não fica sabendo quem contou. */
import { useState } from 'react';
import { View } from 'react-native';
import { Bloco, Botao, CampoTexto, EstadoTela, MensagemErro, Miniatura, OpcaoRadio, Tela, Texto } from '@acessa-evento/ui';
import type { EventoDesenhavel } from '../../shared/evento/bilhete';
import { useEnvio } from '../../shared/hooks/useEnvio';
import type { ApiParticipacao, MotivoDaDenuncia } from '../../shared/participacao/api';

const MOTIVOS: readonly { readonly valor: MotivoDaDenuncia; readonly rotulo: string; readonly dica?: string }[] = [
  { valor: 'nao_existe', rotulo: 'O evento não existe', dica: 'Ou parece golpe' },
  { valor: 'acessibilidade_falsa', rotulo: 'A acessibilidade não é verdade', dica: 'Prometeu e não tem' },
  { valor: 'ofensivo', rotulo: 'Tem algo ofensivo', dica: 'Texto, foto ou atitude' },
  { valor: 'preco_errado', rotulo: 'O preço está errado' },
  { valor: 'outro', rotulo: 'Outra coisa' },
];

export function TelaDenunciar({ slug, evento, api, onVoltar }: { readonly slug: string; readonly evento?: EventoDesenhavel | null; readonly api: Pick<ApiParticipacao, 'denunciar'>; readonly onVoltar: () => void }) {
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
    <Tela titulo="O que está errado?" texto="Quem organiza não fica sabendo que foi você." voltar={onVoltar} rodape={<Botao rotulo="Mandar a denúncia" carregando={envio.enviando} rotuloCarregando="Enviando…" onPress={enviar} />}>
      {evento ? <View accessible className="flex-row items-center gap-[14px] rounded-bloco bg-superficie p-3"><Miniatura arte={evento.arte} tipo={evento.tipo} /><View className="flex-1"><Texto variante="subtitulo">{evento.nome}</Texto></View></View> : null}
      <View accessibilityRole="radiogroup" accessibilityLabel="O que está errado">
        <Bloco>{MOTIVOS.map((opcao) => <OpcaoRadio key={opcao.valor} rotulo={opcao.rotulo} dica={opcao.dica ?? null} marcado={opcao.valor === motivo} onPress={() => setMotivo(opcao.valor)} />)}</Bloco>
      </View>
      <CampoTexto rotulo="Quer explicar? (opcional)" value={detalhe} onChangeText={setDetalhe} multiline maxLength={500} />
      <MensagemErro texto={envio.erro} />
    </Tela>
  );
}
