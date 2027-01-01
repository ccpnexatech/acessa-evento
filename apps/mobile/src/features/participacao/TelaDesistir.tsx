/** "Não posso ir": diz o que acontece antes, confirma num toque só e agradece por liberar a vaga. */
import { useState } from 'react';
import { Bilhete, Botao, Carregando, MensagemErro, Paragrafo, Tela } from '@acessa-evento/ui';
import { bilheteDoEvento, fraseDoEvento } from '../../shared/evento/bilhete';
import type { EventoDesenhavel } from '../../shared/evento/bilhete';
import { useCarga } from '../../shared/hooks/useCarga';
import { useEnvio } from '../../shared/hooks/useEnvio';
import { reaisCurto } from '../../shared/formato';
import type { ApiParticipacao } from '../../shared/participacao/api';
import { CaminhoDoDinheiro } from '../../shared/participacao/CaminhoDoDinheiro';
import { consequencias } from './desistencia';

interface Props {
  readonly evento: EventoDesenhavel & { readonly slug: string };
  readonly api: Pick<ApiParticipacao, 'relacao' | 'desistir'>;
  /** O ingresso saiu: a lista guardada no aparelho precisa saber. */
  readonly onDesistiu: () => void;
  readonly onVoltar: () => void;
  readonly onVerEventos: () => void;
}

export function TelaDesistir({ evento, api, onDesistiu, onVoltar, onVerEventos }: Props) {
  const carga = useCarga(() => api.relacao(evento.slug), [api, evento.slug]);
  const envio = useEnvio();
  const [feito, setFeito] = useState(false);
  const ingresso = carga.dados?.ingresso;
  const valor = ingresso?.valorCentavos ?? 0;
  if (feito) {
    return (
      <Tela titulo={valor ? `${reaisCurto(valor)} voltam para você` : 'Tudo certo'} texto={`A sua vaga em ${evento.nome} ficou livre para outra pessoa.`} voltar={onVoltar} rodape={<Botao rotulo="Ver outros eventos" onPress={onVerEventos} />}>
        {valor ? <CaminhoDoDinheiro semTitulo valorCentavos={valor} primeiro={{ titulo: 'Pedido aceito', texto: 'Na hora, sem precisar explicar' }} /> : null}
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
