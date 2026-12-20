/**
 * Assistente do evento (feature 05): uma pergunta por tela, opções como
 * botões, resposta revisada pela organização e "Isso respondeu sua dúvida?".
 * Funciona sem internet depois da primeira abertura.
 */
import { useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { Botao, Carregando, MensagemErro, Paragrafo, Tela, Texto, Tocavel, useTema } from '@acessa-evento/ui';
import { espaco, raio, tamanho } from '@acessa-evento/tokens';
import { ErroApi } from '../../shared/api/cliente';
import { dataRevisao, linkCanal, progresso } from './modelo';
import type { Assistente, Canal } from './modelo';
import type { AssistenteOffline } from './sincronizacao';

interface Props {
  readonly servico: Pick<AssistenteOffline, 'salvo' | 'sincronizar' | 'avaliar' | 'enviarPendentes'>;
  readonly abrirLink: (url: string) => void;
  readonly onFechar: () => void;
}

/** Cada passo guarda o nó e, ao avançar, a opção escolhida (para voltar com ela marcada). */
interface Passo { readonly id: string; readonly escolha?: number }
type Fim = null | 'sim' | 'nao' | 'canais';

export function TelaAssistente({ servico, abrirLink, onFechar }: Props) {
  const [assistente, setAssistente] = useState<Assistente | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [caminho, setCaminho] = useState<Passo[]>([]);
  const [fim, setFim] = useState<Fim>(null);

  useEffect(() => {
    let vivo = true;
    void (async () => {
      const salvo = await servico.salvo();
      if (vivo && salvo) {
        setAssistente(salvo);
        setCaminho([{ id: salvo.grafo.inicio }]);
        setCarregando(false);
      }
      try {
        const novo = await servico.sincronizar();
        if (!vivo) return;
        // Versão nova enquanto a pessoa não começou: troca. No meio do caminho, mantém a que ela está usando.
        setAssistente((atual) => (atual && atual.versao === novo.versao ? atual : novo));
        setCaminho((lista) => (lista.length > 1 ? lista : [{ id: novo.grafo.inicio }]));
        void servico.enviarPendentes();
      } catch (falha) {
        if (vivo && !salvo) {
          setErro(falha instanceof ErroApi && falha.status === 0
            ? 'Precisamos de internet uma vez para baixar o assistente. Depois ele funciona sem conexão.'
            : falha instanceof Error ? falha.message : 'Não foi possível abrir o assistente.');
        }
      } finally {
        if (vivo) setCarregando(false);
      }
    })();
    return () => {
      vivo = false;
    };
  }, [servico]);

  const atual = caminho.at(-1);
  const no = assistente && atual ? assistente.grafo.nos[atual.id] : undefined;

  // O leitor de tela ouve a posição e a pergunta antes das opções (feature 05).
  const anuncio = no?.tipo === 'pergunta' && assistente && atual
    ? (() => {
        const posicao = progresso(assistente.grafo, atual.id, caminho.length - 1);
        return `Pergunta ${posicao.atual} de ${posicao.total}. ${no.texto}`;
      })()
    : no?.tipo === 'resposta' && !fim ? `${no.titulo}. ${no.texto}` : null;
  useEffect(() => {
    if (anuncio && caminho.length > 1) AccessibilityInfo.announceForAccessibility(anuncio);
  }, [anuncio, caminho.length]);

  if (!assistente || !no || !atual) {
    return (
      <Tela titulo="Assistente do evento" voltar={onFechar}>
        {carregando ? <Carregando rotulo="Carregando o assistente" /> : null}
        <MensagemErro texto={erro} />
      </Tela>
    );
  }

  const escolher = (indice: number, destino: string) => {
    setFim(null);
    setCaminho((lista) => [...lista.slice(0, -1), { id: atual.id, escolha: indice }, { id: destino }]);
  };
  const voltar = () => {
    setFim(null);
    setCaminho((lista) => (lista.length > 1 ? lista.slice(0, -1) : lista));
  };
  const recomecar = () => {
    setFim(null);
    setCaminho([{ id: assistente.grafo.inicio }]);
  };
  const avaliar = (util: boolean) => {
    setFim(util ? 'sim' : 'nao');
    void servico.avaliar({ versao: assistente.versao, respostaId: atual.id, util });
  };

  if (fim === 'canais') {
    return <TelaCanais canais={assistente.canais} abrirLink={abrirLink} onVoltar={() => setFim(null)} />;
  }

  if (no.tipo === 'pergunta') {
    const posicao = progresso(assistente.grafo, atual.id, caminho.length - 1);
    return (
      <Tela titulo="Assistente do evento">
        <PerguntaAtual rotulo={`Pergunta ${posicao.atual} de ${posicao.total}`} texto={no.texto} />
        <View style={estilos.opcoes}>
          {no.opcoes.map((opcao, indice) => <BotaoOpcao key={`${atual.id}-${indice}`} rotulo={opcao.rotulo} selecionada={atual.escolha === indice} onPress={() => escolher(indice, opcao.destino)} />)}
        </View>
        {caminho.length > 1 ? <Botao variante="secundario" rotulo="Voltar" onPress={voltar} /> : null}
        <Botao variante="texto" rotulo="Não encontrei. Falar com a organização" onPress={() => setFim('canais')} />
        <Botao variante="texto" rotulo="Fechar o assistente" onPress={onFechar} />
      </Tela>
    );
  }

  return (
    <Tela titulo={no.titulo}>
      <Paragrafo>{no.texto}</Paragrafo>
      <Paragrafo secundario>{`Revisada pela organização em ${dataRevisao(no.revisadaEm)}.`}</Paragrafo>
      {fim === null ? (
        <View style={estilos.avaliacao}>
          <PerguntaAtual texto="Isso respondeu sua dúvida?" />
          <View style={estilos.simNao}>
            <View style={{ flex: 1 }}><Botao rotulo="Sim" onPress={() => avaliar(true)} /></View>
            <View style={{ flex: 1 }}><Botao variante="secundario" rotulo="Não" onPress={() => avaliar(false)} /></View>
          </View>
        </View>
      ) : null}
      {fim === 'sim' ? <MensagemErro tom="info" texto="Que bom! Obrigado por avisar." /> : null}
      {fim === 'nao' ? (
        <>
          <MensagemErro tom="info" texto="Obrigado por avisar. A organização vê quais respostas não ajudaram, sem saber quem respondeu." />
          <Botao rotulo="Falar com a organização" onPress={() => setFim('canais')} />
        </>
      ) : null}
      <Botao variante="secundario" rotulo="Voltar" onPress={voltar} />
      <Botao variante="texto" rotulo="Fazer outra pergunta" onPress={recomecar} />
    </Tela>
  );
}

function PerguntaAtual({ rotulo, texto }: { rotulo?: string; texto: string }) {
  const { cartela } = useTema();
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={rotulo ? `${rotulo}. ${texto}` : texto} style={estilos.pergunta}>
      {rotulo ? <Texto variante="corpoForte" style={[estilos.progresso, { color: cartela.marcaForte }]}>{rotulo}</Texto> : null}
      <Texto variante="tituloGrande" style={[estilos.textoPergunta, { color: cartela.texto }]}>{texto}</Texto>
    </View>
  );
}

function BotaoOpcao({ rotulo, selecionada, onPress }: { rotulo: string; selecionada: boolean; onPress: () => void }) {
  const { cartela } = useTema();
  return (
    <Tocavel
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ selected: selecionada }}
      onPress={onPress}
      style={({ pressed }) => [
        estilos.opcao,
        { borderColor: selecionada ? cartela.marca : cartela.bordaControle, backgroundColor: selecionada ? cartela.marcaClara : cartela.fundo, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <Texto variante="subtitulo" style={[estilos.rotuloOpcao, { color: cartela.texto }]}>{selecionada ? `✓ ${rotulo}` : rotulo}</Texto>
      <Texto variante="subtitulo" style={[estilos.rotuloOpcao, { color: cartela.textoSuave }]}>›</Texto>
    </Tocavel>
  );
}

const ACAO_CANAL: Readonly<Record<Canal['tipo'], string>> = { email: 'Enviar e-mail', telefone: 'Ligar', whatsapp: 'Abrir o WhatsApp', balcao: '' };
const NOME_CANAL: Readonly<Record<Canal['tipo'], string>> = { email: 'e-mail', telefone: 'telefone', whatsapp: 'whatsapp', balcao: 'balcão' };

/** "Abrir o WhatsApp", sem repetir o nome quando o rótulo já diz o canal (relatório U6). */
export function nomeDoBotaoDoCanal(canal: Pick<Canal, 'tipo' | 'rotulo'>): string {
  return canal.rotulo.toLocaleLowerCase('pt-BR').includes(NOME_CANAL[canal.tipo]) ? ACAO_CANAL[canal.tipo] : `${ACAO_CANAL[canal.tipo]}: ${canal.rotulo}`;
}

function TelaCanais({ canais, abrirLink, onVoltar }: { canais: readonly Canal[]; abrirLink: (url: string) => void; onVoltar: () => void }) {
  const { cartela } = useTema();
  return (
    <Tela titulo="Falar com a organização" voltar={onVoltar} rotuloVoltar="Voltar ao assistente">
      {canais.map((canal) => {
        const link = linkCanal(canal);
        return (
          <View key={`${canal.tipo}-${canal.valor}`} style={[estilos.canal, { backgroundColor: cartela.superficie }]}>
            <Texto variante="subtitulo" style={[estilos.rotuloOpcao, { color: cartela.texto }]}>{canal.rotulo}</Texto>
            <Texto variante="corpoGrande" style={[estilos.valorCanal, { color: cartela.textoSuave }]}>{canal.valor}</Texto>
            {link ? <Botao variante="secundario" icone="abrirFora" rotulo={nomeDoBotaoDoCanal(canal)} onPress={() => abrirLink(link)} /> : null}
          </View>
        );
      })}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  pergunta: { gap: espaco['1'] },
  progresso: {},
  textoPergunta: {},
  opcoes: { gap: espaco['2'] },
  opcao: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espaco['2'], minHeight: tamanho.touchLg, padding: espaco['4'], borderWidth: 2, borderRadius: raio.md },
  rotuloOpcao: { flexShrink: 1 },
  avaliacao: { gap: espaco['3'] },
  simNao: { flexDirection: 'row', gap: espaco['3'] },
  canal: { padding: espaco['4'], borderRadius: raio.lg, gap: espaco['2'] },
  valorCanal: {},
});
