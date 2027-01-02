/**
 * Assistente do evento (feature 05): uma pergunta por tela, resposta revisada
 * pela organização e "Isso respondeu sua dúvida?". Grafo de decisão, sem IA
 * (ADR 0008). Funciona sem internet depois da primeira abertura.
 */
import { useEffect } from 'react';
import { AccessibilityInfo } from 'react-native';
import { Carregando, EstadoTela, Tela } from '@acessa-evento/ui';
import { TelaCanais } from './TelaCanais';
import { TelaPergunta } from './TelaPergunta';
import { TelaResposta } from './TelaResposta';
import { anuncioDoPasso, posicaoDaPergunta } from './conversa';
import { useAssistente } from './useAssistente';
import type { ServicoAssistente } from './useAssistente';
import { useConversa } from './useConversa';

interface Props {
  readonly servico: ServicoAssistente;
  readonly abrirLink: (url: string) => void;
  readonly onFechar: () => void;
}

export function TelaAssistente({ servico, abrirLink, onFechar }: Props) {
  const conversa = useConversa(servico);
  const { assistente, carregando, erro } = useAssistente(servico, conversa.comecar);
  const no = assistente && conversa.atual ? assistente.grafo.nos[conversa.atual.id] : undefined;
  const anuncio = assistente ? anuncioDoPasso(assistente.grafo, conversa.caminho, conversa.fim !== null) : null;
  useEffect(() => {
    if (anuncio && conversa.caminho.length > 1) AccessibilityInfo.announceForAccessibility(anuncio);
  }, [anuncio, conversa.caminho.length]);

  if (!assistente || !no) {
    return (
      <Tela titulo="Assistente do evento" voltar={onFechar}>
        {carregando ? <Carregando rotulo="Carregando o assistente" /> : null}
        {erro ? <EstadoTela tipo="vazio" titulo="Ainda sem assistente" texto={erro} /> : null}
      </Tela>
    );
  }
  const pedirCanais = () => conversa.setFim('canais');
  if (conversa.fim === 'canais') return <TelaCanais canais={assistente.canais} abrirLink={abrirLink} onVoltar={() => conversa.setFim(null)} />;
  if (no.tipo === 'pergunta') {
    return <TelaPergunta pergunta={no} posicao={posicaoDaPergunta(assistente.grafo, conversa.caminho)} escolhida={conversa.atual?.escolha} podeVoltar={conversa.caminho.length > 1}
      aoEscolher={conversa.escolher} aoVoltar={conversa.voltar} aoPedirCanais={pedirCanais} onFechar={onFechar} />;
  }
  return <TelaResposta resposta={no} fim={conversa.fim} aoAvaliar={(util) => conversa.avaliar(assistente, util)} aoPedirCanais={pedirCanais}
    aoVoltar={conversa.voltar} aoRecomecar={() => conversa.recomecar(assistente)} />;
}
