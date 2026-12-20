/**
 * Leitor por ponto (protótipo "Chegou o dia", tela 3): escolher o ponto, ler o
 * QR, ver o resultado e, se preciso, buscar pelo nome. A resposta chega por
 * texto, símbolo, vibração e leitor de tela, nunca só por cor.
 */
import { useEffect, useState } from 'react';
import type { ComponentType } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { espaco, raio, tamanho } from '@acessa-evento/tokens';
import { Botao, CaixaMarcar, CampoTexto, Carregando, Icone, MensagemErro, OpcaoRadio, Paragrafo, Tela, Texto, Tocavel, useTema } from '@acessa-evento/ui';
import { Xilo } from '../../shared/xilo/Xilo';
import { useLeitor } from './ProvedorLeitor';
import { buscarCredencial, explicar } from './modelo';
import type { Credencial, Meia, ResultadoLeitura } from './modelo';
import { quando } from '../../shared/formato';
import { NOME_DA_CATEGORIA, ORIENTACAO_RECURSO } from '../../shared/portao/rotulos';
import type { PropsLeitor } from '../../shared/portao/LeitorCamera';
import type { SinalDeLeitura } from '../../shared/portao/vibracao';

interface Props {
  readonly Leitor: ComponentType<PropsLeitor>;
  readonly vibrar: (sinal: SinalDeLeitura) => void;
  readonly onSair: () => void;
  readonly agora?: () => number;
}

type Modo = { readonly tela: 'inicio' } | { readonly tela: 'leitor' } | { readonly tela: 'busca' }
  | { readonly tela: 'manual'; readonly credencial: Credencial }
  | { readonly tela: 'resultado'; readonly resultado: ResultadoLeitura; readonly voltarPara: 'leitor' | 'busca' };

const VIBRACAO: Readonly<Record<ResultadoLeitura['tipo'], SinalDeLeitura>> = { liberado: 'valido', repetido: 'repetido', negado: 'invalido', invalido: 'invalido' };

export function FluxoLeitor({ Leitor, vibrar, onSair, agora = Date.now }: Props) {
  const leitor = useLeitor();
  const [modo, setModo] = useState<Modo>({ tela: 'inicio' });
  const mostrar = (resultado: ResultadoLeitura, voltarPara: 'leitor' | 'busca') => {
    vibrar(VIBRACAO[resultado.tipo]);
    setModo({ tela: 'resultado', resultado, voltarPara });
  };

  if (!leitor.pacote) {
    return (
      <Tela titulo="Leitor" voltar={onSair}>
        {leitor.carregando ? <Carregando rotulo="Baixando a lista do evento" /> : null}
        <MensagemErro texto={leitor.erro} />
        {!leitor.carregando ? (
          <>
            <View style={estilos.cena}><Xilo nome="semInternet" largura={200} decorativa /></View>
            <Paragrafo>Precisamos de internet uma vez para baixar a lista do evento. Depois, o leitor funciona sem conexão.</Paragrafo>
            <Botao rotulo="Baixar a lista" onPress={() => void leitor.atualizar()} />
          </>
        ) : null}
      </Tela>
    );
  }
  if (modo.tela === 'leitor') return <TelaCamera Leitor={Leitor} onLer={async (texto) => mostrar(await leitor.ler(texto), 'leitor')} onVoltar={() => setModo({ tela: 'inicio' })} />;
  if (modo.tela === 'resultado') return <TelaResultado resultado={modo.resultado} agora={agora()} onProximo={() => setModo({ tela: modo.voltarPara })} onInicio={() => setModo({ tela: 'inicio' })} />;
  if (modo.tela === 'busca') return <TelaBusca onEscolher={(credencial) => setModo({ tela: 'manual', credencial })} onVoltar={() => setModo({ tela: 'inicio' })} />;
  if (modo.tela === 'manual') {
    return <TelaManual credencial={modo.credencial} onConfirmar={async () => mostrar(await leitor.liberarManual(modo.credencial), 'busca')} onVoltar={() => setModo({ tela: 'busca' })} />;
  }
  return <TelaInicio onLer={() => setModo({ tela: 'leitor' })} onBuscar={() => setModo({ tela: 'busca' })} onSair={onSair} />;
}

function StatusFila() {
  const { cartela } = useTema();
  const { naFila, conexao } = useLeitor();
  const texto = naFila === 0
    ? conexao === 'offline' ? 'Sem internet. Nada na fila.' : 'Tudo enviado.'
    : `${naFila} na fila${conexao === 'offline' ? '. Enviamos quando a internet voltar.' : '. Enviando…'}`;
  const pendente = naFila > 0 || conexao === 'offline';
  return (
    <View accessibilityLiveRegion="polite" style={[estilos.status, { backgroundColor: pendente ? cartela.avisoSuave : cartela.sucessoSuave }]}>
      <Texto variante="subtitulo" style={[estilos.forte, { color: pendente ? cartela.aviso : cartela.sucesso }]}>{texto}</Texto>
    </View>
  );
}

function TelaInicio({ onLer, onBuscar, onSair }: { onLer: () => void; onBuscar: () => void; onSair: () => void }) {
  const { cartela } = useTema();
  const leitor = useLeitor();
  const pacote = leitor.pacote;
  if (!pacote) return null;
  const zona = (id: string | null) => (id === null ? 'Entrada do evento' : pacote.zonas.find((candidata) => candidata.id === id)?.nome ?? 'Área');
  const baixada = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(pacote.geradoEm));
  return (
    <Tela titulo="Leitor" rodape={<Botao rotulo="Ler QR" desabilitado={!leitor.ponto} onPress={onLer} />} voltar={onSair}>
      <Paragrafo>{pacote.evento.nome}</Paragrafo>
      <StatusFila />
      <MensagemErro texto={leitor.erro} />
      <Texto variante="titulo" accessibilityRole="header" style={[estilos.secao, { color: cartela.texto }]}>Em que ponto este celular está?</Texto>
      {pacote.pontos.length === 0 ? <Paragrafo>Nenhum ponto de leitura foi criado. Peça à organização para criar um em "Pontos de leitura".</Paragrafo> : null}
      <View accessibilityRole="radiogroup" style={estilos.grupo}>
        {pacote.pontos.map((ponto) => (
          <OpcaoRadio
            key={ponto.id}
            rotulo={ponto.nome}
            dica={`${zona(ponto.zonaId)} · ${ponto.modo === 'entrada_unica' ? 'vale a primeira entrada' : 'conta toda passagem'}`}
            marcado={leitor.ponto?.id === ponto.id}
            onPress={() => leitor.escolherPonto(ponto.id)}
          />
        ))}
      </View>
      {!leitor.ponto && pacote.pontos.length > 0 ? <Paragrafo secundario>Escolha o ponto para começar a ler.</Paragrafo> : null}
      <Botao variante="secundario" rotulo="Buscar pelo nome" desabilitado={!leitor.ponto} onPress={onBuscar} />
      <Paragrafo secundario>{`Lista com ${pacote.credenciais.length === 1 ? '1 credencial' : `${pacote.credenciais.length} credenciais`}, baixada às ${baixada}.`}</Paragrafo>
      <Botao variante="texto" rotulo="Atualizar a lista" onPress={() => void leitor.atualizar()} />
      <Paragrafo secundario>Não saia da conta com leituras na fila: elas só existem neste aparelho até serem enviadas.</Paragrafo>
    </Tela>
  );
}

function TelaCamera({ Leitor, onLer, onVoltar }: { Leitor: ComponentType<PropsLeitor>; onLer: (texto: string) => void; onVoltar: () => void }) {
  const { cartela } = useTema();
  const { ponto } = useLeitor();
  const [lido, setLido] = useState(false);
  return (
    <View style={[estilos.camera, { backgroundColor: cartela.fundo }]}>
      <View style={estilos.cameraTopo}>
        <Texto variante="tituloGrande" accessibilityRole="header" style={[estilos.titulo, { color: cartela.texto }]}>Aponte para o QR</Texto>
        <Texto variante="corpoGrande" style={[estilos.linha, { color: cartela.textoSuave }]}>{ponto?.nome}</Texto>
        <StatusFila />
      </View>
      <View style={estilos.visor}>
        <Leitor
          onLer={(texto) => {
            // A câmera dispara várias vezes por segundo: só a primeira leitura conta.
            if (lido) return;
            setLido(true);
            onLer(texto);
          }}
        />
      </View>
      <View style={estilos.cameraRodape}>
        <Botao variante="secundario" rotulo="Voltar" onPress={onVoltar} />
      </View>
    </View>
  );
}

function TelaResultado({ resultado, agora, onProximo, onInicio }: { resultado: ResultadoLeitura; agora: number; onProximo: () => void; onInicio: () => void }) {
  const { cartela } = useTema();
  const bom = resultado.tipo === 'liberado';
  const fundo = bom ? cartela.sucessoSuave : resultado.tipo === 'repetido' ? cartela.avisoSuave : cartela.erroSuave;
  const cor = bom ? cartela.sucesso : resultado.tipo === 'repetido' ? cartela.aviso : cartela.erro;
  const explicacao = resultado.tipo === 'negado' || resultado.tipo === 'invalido' ? explicar(resultado) : null;
  const titulo = bom ? 'Pode entrar' : resultado.tipo === 'repetido' ? (quando(resultado.anterior.em, agora).startsWith('hoje') ? 'Já entrou hoje' : 'Já entrou') : explicacao?.titulo ?? '';
  const credencial = resultado.tipo === 'invalido' ? null : resultado.credencial;
  const linhas = resultado.tipo === 'repetido' ? [`Primeira entrada ${quando(resultado.anterior.em, agora)}, em ${resultado.anterior.onde}.`] : explicacao ? [explicacao.oQueFazer] : [];
  const categoria = credencial ? [NOME_DA_CATEGORIA[credencial.categoria] ?? credencial.categoria, credencial.tipo].filter(Boolean).join(' · ') : null;
  const anuncio = [titulo, credencial?.nome, categoria, ...linhas].filter(Boolean).join('. ');

  // Quem usa leitor de tela na equipe ouve o resultado sem procurar na tela.
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(anuncio);
  }, [anuncio]);

  return (
    <Tela titulo={titulo} rodape={<Botao rotulo={resultado.tipo === 'invalido' ? 'Tentar de novo' : 'Ler o próximo'} onPress={onProximo} />}>
      <View style={[estilos.resultado, { backgroundColor: fundo, borderColor: cor }]}>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><Icone nome={bom ? 'sucesso' : resultado.tipo === 'repetido' ? 'aviso' : 'erro'} tamanho={72} cor={cor} /></View>
        {credencial ? <Texto variante="tituloGrande" style={[estilos.nome, { color: cartela.texto }]}>{credencial.nome}</Texto> : null}
        {categoria ? <Texto variante="corpoGrande" style={[estilos.linha, { color: cartela.texto }]}>{categoria}</Texto> : null}
        {linhas.map((linha) => <Texto variante="corpoGrande" key={linha} style={[estilos.linha, { color: cartela.texto }]}>{linha}</Texto>)}
      </View>
      {resultado.tipo === 'liberado' && resultado.meia ? <ConferenciaDeMeia meia={resultado.meia} /> : null}
      {bom ? credencial?.recursos.map((rec) => {
        const item = ORIENTACAO_RECURSO[rec];
        return item ? (
          <View key={rec} accessible style={[estilos.cartao, { backgroundColor: cartela.marcaClara, borderColor: cartela.marca }]}>
            <Texto variante="subtitulo" style={[estilos.forte, { color: cartela.marcaForte }]}>{item.precisa}</Texto>
            <Texto variante="corpoGrande" style={[estilos.linhaEsquerda, { color: cartela.texto }]}>{item.onde}</Texto>
          </View>
        ) : null;
      }) : null}
      <Botao variante="texto" rotulo="Voltar ao início" onPress={onInicio} />
    </Tela>
  );
}

/** Meia-entrada: a equipe olha o documento e marca. Nada é fotografado nem guardado. */
function ConferenciaDeMeia({ meia }: { meia: Meia }) {
  const { cartela } = useTema();
  const { conferirMeia } = useLeitor();
  const [feito, setFeito] = useState<'confirmada' | 'recusada' | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const marcar = async (resultado: 'confirmada' | 'recusada') => {
    const falha = await conferirMeia(meia.id, resultado);
    setErro(falha);
    if (!falha) setFeito(resultado);
  };
  return (
    <View style={[estilos.cartao, { backgroundColor: cartela.avisoSuave, borderColor: cartela.aviso }]}>
      <Texto variante="subtitulo" accessibilityRole="header" style={[estilos.forte, { color: cartela.aviso }]}>{`Meia-entrada: conferir ${meia.documento}`}</Texto>
      {feito ? (
        <Texto variante="corpoGrande" accessibilityLiveRegion="polite" style={[estilos.linhaEsquerda, { color: cartela.texto }]}>
          {feito === 'confirmada' ? 'Conferido. Ficou registrado com o seu nome.' : 'Registrado como não apresentado. Encaminhe à organização.'}
        </Texto>
      ) : (
        <>
          <Botao variante="secundario" rotulo="Conferido" onPress={() => void marcar('confirmada')} />
          <Botao variante="texto" rotulo="Não apresentou" onPress={() => void marcar('recusada')} />
        </>
      )}
      <MensagemErro texto={erro} />
    </View>
  );
}

function TelaBusca({ onEscolher, onVoltar }: { onEscolher: (credencial: Credencial) => void; onVoltar: () => void }) {
  const { cartela } = useTema();
  const { pacote } = useLeitor();
  const [termo, setTermo] = useState('');
  const achados = pacote ? buscarCredencial(pacote, termo) : [];
  return (
    <Tela titulo="Buscar pelo nome" voltar={onVoltar}>
      <CampoTexto rotulo="Nome da pessoa" placeholder="Digite pelo menos 2 letras" value={termo} onChangeText={setTermo} autoCorrect={false} />
      {termo.trim().length >= 2 ? (
        <Texto variante="corpoGrande" accessibilityLiveRegion="polite" style={[estilos.linhaEsquerda, { color: cartela.textoSuave }]}>
          {achados.length === 0 ? 'Ninguém com esse nome na lista.' : achados.length === 1 ? '1 pessoa encontrada.' : `${achados.length} pessoas encontradas.`}
        </Texto>
      ) : null}
      {achados.map((achado) => {
        const categoria = NOME_DA_CATEGORIA[achado.categoria] ?? achado.categoria;
        return (
          <Tocavel
            key={achado.id}
            accessibilityRole="button"
            accessibilityLabel={`${achado.nome}, ${categoria}`}
            onPress={() => onEscolher(achado)}
            style={({ pressed }) => [estilos.pessoa, { backgroundColor: cartela.superficie, opacity: pressed ? 0.85 : 1 }]}
          >
            <Texto variante="subtitulo" style={[estilos.forte, { color: cartela.texto }]}>{achado.nome}</Texto>
            <Texto variante="corpoGrande" style={[estilos.linhaEsquerda, { color: cartela.textoSuave }]}>{categoria}</Texto>
          </Tocavel>
        );
      })}
    </Tela>
  );
}

function TelaManual({ credencial, onConfirmar, onVoltar }: { credencial: Credencial; onConfirmar: () => Promise<void>; onVoltar: () => void }) {
  const [conferido, setConferido] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const confirmar = async () => {
    if (!conferido) {
      setErro('Confira um documento com foto antes de liberar à mão.');
      return;
    }
    setEnviando(true);
    await onConfirmar();
  };
  return (
    <Tela titulo={credencial.nome} rodape={<Botao rotulo="Liberar à mão" rotuloCarregando="Registrando…" carregando={enviando} onPress={() => void confirmar()} />} voltar={onVoltar} rotuloVoltar="Voltar para a busca">
      <Paragrafo>{NOME_DA_CATEGORIA[credencial.categoria] ?? credencial.categoria}</Paragrafo>
      <Paragrafo secundario>A liberação à mão fica registrada com o seu nome. A regra do ponto continua valendo.</Paragrafo>
      <CaixaMarcar rotulo="Conferi um documento com foto" marcado={conferido} onMudar={(valor) => { setConferido(valor); setErro(null); }} erro={erro} />
    </Tela>
  );
}

const estilos = StyleSheet.create({
  status: { padding: espaco['3'], borderRadius: raio.md },
  cena: { alignItems: 'center' },
  forte: {},
  secao: {},
  grupo: { gap: espaco['2'] },
  camera: { flex: 1 },
  cameraTopo: { padding: espaco['4'], paddingTop: espaco['12'], gap: espaco['2'] },
  visor: { flex: 1, marginHorizontal: espaco['4'], borderRadius: raio.lg, overflow: 'hidden' },
  cameraRodape: { padding: espaco['4'] },
  titulo: {},
  resultado: { padding: espaco['6'], borderRadius: raio.lg, borderWidth: 3, gap: espaco['2'], alignItems: 'center' },
  simbolo: {},
  nome: { textAlign: 'center' },
  linha: { textAlign: 'center' },
  linhaEsquerda: {},
  cartao: { padding: espaco['4'], borderRadius: raio.lg, borderWidth: 2, gap: espaco['2'] },
  busca: { minHeight: tamanho.touchLg, paddingHorizontal: espaco['3'], borderBottomWidth: 2, borderTopLeftRadius: raio.sm, borderTopRightRadius: raio.sm },
  pessoa: { padding: espaco['4'], borderRadius: raio.lg, gap: 2 },
});
