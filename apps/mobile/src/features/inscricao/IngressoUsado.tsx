/** Depois do evento: "Você foi!", o certificado e uma pergunta só sobre a participação (ADR 0058). */
import { useState } from 'react';
import { View } from 'react-native';
import { Bilhete, Bloco, Botao, Chip, Linha, MensagemErro, Secao, Tela, Texto } from '@acessa-evento/ui';
import { bilheteDoEvento } from '../../shared/evento/bilhete';
import { useCarga } from '../../shared/hooks/useCarga';
import { useEnvio } from '../../shared/hooks/useEnvio';
import type { CaminhosDoIngresso } from './AcoesDoIngresso';
import type { Ingresso } from './modelo';

/** A nota que cada resposta vira: quanto menos atrapalhou, maior. */
const RESPOSTAS = [[5, 'Nada'], [3, 'Um pouco'], [1, 'Muito']] as const;

interface Props {
  readonly ingresso: Ingresso;
  readonly hoje: string;
  readonly caminhos?: CaminhosDoIngresso;
  readonly onVoltar: () => void;
}

export function IngressoUsado({ ingresso, hoje, caminhos, onVoltar }: Props) {
  const { evento, checkin, id } = ingresso;
  const { dados } = useCarga(async () => (await caminhos?.participacao.relacao(evento.slug)) ?? null, [caminhos, evento.slug]);
  const [nota, setNota] = useState<number | null>(null);
  const envio = useEnvio();
  const foi = Boolean(checkin) || dados?.foi === true;
  const marcada = nota ?? dados?.opiniao?.nota ?? null;
  const responder = (valor: number) => { setNota(valor); void envio.enviar(async () => { await caminhos?.participacao.opinar(evento.slug, valor, dados?.opiniao?.texto ?? ''); }, () => setNota(null)); };
  return (
    <Tela titulo={foi ? 'Você foi!' : 'Este evento já passou'} texto={foi ? 'Está guardado no seu perfil.' : 'Não vimos a sua entrada neste evento.'} voltar={onVoltar} rotuloVoltar="Fechar o ingresso" naAba>
      <Bilhete {...bilheteDoEvento(evento, hoje)} />
      {foi && caminhos ? (
        <>
          <Secao titulo="Algo atrapalhou a sua participação?">
            <View className="flex-row flex-wrap gap-2">{RESPOSTAS.map(([valor, rotulo]) => <Chip key={valor} rotulo={rotulo} ligado={marcada === valor} onMudar={() => responder(valor)} />)}</View>
            <MensagemErro texto={envio.erro} />
            <Texto variante="legenda" tom="suave" className="px-1.5" accessibilityLiveRegion="polite">{marcada ? 'Obrigado. A organização vê a resposta sem o seu nome.' : 'A organização vê a resposta sem o seu nome.'}</Texto>
          </Secao>
          <Bloco><Linha icone="editar" titulo={dados?.opiniao ? 'Mudar minha opinião' : 'Contar como foi'} onPress={() => caminhos.onOpinar(evento.slug)} /></Bloco>
          {dados?.ingresso?.certificado ? <Botao rotulo="Abrir o certificado" onPress={() => caminhos.onCertificado(id)} /> : null}
        </>
      ) : null}
    </Tela>
  );
}
