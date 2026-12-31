/** "Não posso ir": diz o que acontece antes, confirma num toque só e agradece por liberar a vaga. */
import { useState } from 'react';
import { Bilhete, Botao, Carregando, EstadoTela, MensagemErro, Paragrafo, Tela } from '@acessa-evento/ui';
import { bilheteDoEvento, fraseDoEvento } from '../../shared/evento/bilhete';
import type { EventoDesenhavel } from '../../shared/evento/bilhete';
import { useCarga } from '../../shared/hooks/useCarga';
import { useEnvio } from '../../shared/hooks/useEnvio';
import type { ApiParticipacao } from '../../shared/participacao/api';
import { consequencias } from './desistencia';

interface Props {
  readonly evento: EventoDesenhavel & { readonly slug: string };
  readonly api: Pick<ApiParticipacao, 'relacao' | 'desistir'>;
  /** O ingresso saiu: a lista guardada no aparelho precisa saber. */
  readonly onDesistiu: () => void;
  readonly onVoltar: () => void;
}

export function TelaDesistir({ evento, api, onDesistiu, onVoltar }: Props) {
  const carga = useCarga(() => api.relacao(evento.slug), [api, evento.slug]);
  const envio = useEnvio();
  const [feito, setFeito] = useState(false);
  const ingresso = carga.dados?.ingresso;
  if (feito) {
    return (
      <Tela titulo="Tudo certo" rodape={<Botao rotulo="Concluir" onPress={onVoltar} />}>
        <EstadoTela tipo="sucesso" titulo="A sua vaga vai para outra pessoa" texto={`Obrigado por avisar. O seu ingresso de ${evento.nome} não vale mais.`} />
      </Tela>
    );
  }
  const desistir = () => ingresso && void envio.enviar(async () => { await api.desistir(ingresso.id); setFeito(true); onDesistiu(); });
  const rodape = ingresso?.desistirAte ? <Botao variante="perigo" rotulo="Devolver o ingresso" carregando={envio.enviando} rotuloCarregando="Devolvendo…" onPress={desistir} /> : undefined;
  return (
    <Tela titulo="Não vai poder ir?" voltar={onVoltar} rodape={rodape}>
      <Bilhete {...bilheteDoEvento(evento)} descricao={fraseDoEvento(evento)} />
      {carga.carregando ? <Carregando rotulo="Conferindo o ingresso" /> : null}
      <MensagemErro texto={carga.erro ?? envio.erro} />
      {carga.erro ? <Botao variante="secundario" rotulo="Tentar de novo" onPress={carga.recarregar} /> : null}
      {carga.dados ? consequencias(ingresso ?? null).map((frase) => <Paragrafo key={frase}>{frase}</Paragrafo>) : null}
    </Tela>
  );
}
