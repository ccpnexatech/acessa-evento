/**
 * Credenciamento da equipe (protótipo C1 a C3): início com portão e fila,
 * leitor de QR, resultado e busca manual. A câmera e a vibração chegam por
 * props (portas), para a tela ser testada sem aparelho.
 */
import { useEffect, useState } from 'react';
import type { ComponentType } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { Botao, CaixaMarcar, CampoTexto, Carregando, Icone, MensagemErro, Paragrafo, Tela, Texto, Tocavel, useTema } from '@acessa-evento/ui';
import { espaco, raio, tamanho } from '@acessa-evento/tokens';
import { useCredenciamento } from './ProvedorCredenciamento';
import { buscarPorNome, entradasDoEvento } from './modelo';
import { PainelDeEntradas } from './PainelDeEntradas';
import { StatusDaFila } from './StatusDaFila';
import { UltimasEntradas } from './UltimasEntradas';
import type { Participante, Resultado } from './modelo';
import { quando } from '../../shared/formato';
import { ORIENTACAO_RECURSO } from '../../shared/portao/rotulos';
import type { SinalDeLeitura } from '../../shared/portao/vibracao';
import type { PropsLeitor } from '../../shared/portao/LeitorCamera';

interface Props {
  readonly Leitor: ComponentType<PropsLeitor>;
  readonly vibrar: (sinal: SinalDeLeitura) => void;
  readonly onSair: () => void;
  readonly agora?: () => number;
}

type Modo = { readonly tela: 'inicio' } | { readonly tela: 'leitor' } | { readonly tela: 'busca' }
  | { readonly tela: 'manual'; readonly participante: Participante }
  | { readonly tela: 'resultado'; readonly resultado: Resultado; readonly voltarPara: 'leitor' | 'busca' };

const TEXTO_INVALIDO: Readonly<Record<Extract<Resultado, { tipo: 'invalido' }>['motivo'], string>> = {
  formato: 'O código lido não é um ingresso do app.',
  assinatura: 'A assinatura do ingresso não confere.',
  vencido: 'Este ingresso está fora da validade.',
  outro_evento: 'Este ingresso é de outro evento.',
};

export function FluxoCredenciamento({ Leitor, vibrar, onSair, agora = Date.now }: Props) {
  const credenciamento = useCredenciamento();
  const [modo, setModo] = useState<Modo>({ tela: 'inicio' });

  const mostrar = (resultado: Resultado, voltarPara: 'leitor' | 'busca') => {
    vibrar(resultado.tipo);
    setModo({ tela: 'resultado', resultado, voltarPara });
  };

  if (!credenciamento.pacote) {
    return (
      <Tela titulo="Credenciamento" voltar={onSair}>
        {credenciamento.carregando ? <Carregando rotulo="Baixando a lista do evento" /> : null}
        <MensagemErro texto={credenciamento.erro} />
        {!credenciamento.carregando ? (
          <>
            <Paragrafo>Precisamos de internet uma vez para baixar a lista do evento. Depois, o leitor funciona sem conexão.</Paragrafo>
            <Botao rotulo="Baixar a lista" onPress={() => void credenciamento.baixarPacote()} />
          </>
        ) : null}
      </Tela>
    );
  }

  if (modo.tela === 'leitor') {
    return <TelaLeitor Leitor={Leitor} onLer={async (texto) => mostrar(await credenciamento.ler(texto), 'leitor')} onVoltar={() => setModo({ tela: 'inicio' })} />;
  }
  if (modo.tela === 'resultado') {
    return <TelaResultado resultado={modo.resultado} agora={agora()} onProximo={() => setModo({ tela: modo.voltarPara })} onInicio={() => setModo({ tela: 'inicio' })} />;
  }
  if (modo.tela === 'busca') {
    return <TelaBusca onEscolher={(participante) => setModo({ tela: 'manual', participante })} onVoltar={() => setModo({ tela: 'inicio' })} agora={agora()} />;
  }
  if (modo.tela === 'manual') {
    return (
      <TelaManual
        participante={modo.participante}
        onConfirmar={async () => mostrar(await credenciamento.checkinManual(modo.participante.ingressoId), 'busca')}
        onVoltar={() => setModo({ tela: 'busca' })}
      />
    );
  }
  return <TelaInicio onLer={() => setModo({ tela: 'leitor' })} onBuscar={() => setModo({ tela: 'busca' })} onSair={onSair} />;
}

function TelaInicio({ onLer, onBuscar, onSair }: { onLer: () => void; onBuscar: () => void; onSair: () => void }) {
  const credenciamento = useCredenciamento();
  const pacote = credenciamento.pacote;
  if (!pacote) return null;
  const baixada = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(pacote.geradoEm));
  const entradas = entradasDoEvento(pacote.participantes, credenciamento.primeiraEntrada);
  return (
    <Tela titulo="Credenciamento" sobretitulo={pacote.evento.nome} rodape={<Botao icone="leitor" rotulo="Ler QR" onPress={onLer} />} voltar={onSair}>
      <PainelDeEntradas entraram={entradas.total} inscritos={pacote.participantes.length} portao={credenciamento.portao} />
      <StatusDaFila />
      <MensagemErro texto={credenciamento.erro} />
      <CampoTexto rotulo="Portão" dica="Aparece no relatório e para quem já entrou." value={credenciamento.portao} onChangeText={credenciamento.definirPortao} maxLength={40} />
      <Botao variante="secundario" icone="buscar" rotulo="Buscar pelo nome" onPress={onBuscar} />
      <UltimasEntradas entradas={entradas.ultimas} />
      <Paragrafo secundario>{`Lista com ${pacote.participantes.length === 1 ? '1 participante' : `${pacote.participantes.length} participantes`}, baixada às ${baixada}.`}</Paragrafo>
      <Botao variante="texto" rotulo="Atualizar a lista" onPress={() => void credenciamento.sincronizar().then(credenciamento.baixarPacote)} />
      <Paragrafo secundario>Não saia da conta com check-ins na fila: eles só existem neste aparelho até serem enviados.</Paragrafo>
    </Tela>
  );
}

function TelaLeitor({ Leitor, onLer, onVoltar }: { Leitor: ComponentType<PropsLeitor>; onLer: (texto: string) => void; onVoltar: () => void }) {
  const { cartela } = useTema();
  const [lido, setLido] = useState(false);
  return (
    <View style={[estilos.leitor, { backgroundColor: cartela.fundo }]}>
      <View style={estilos.leitorTopo}>
        <Texto variante="tituloGrande" accessibilityRole="header" style={[estilos.titulo, { color: cartela.texto }]}>Aponte para o QR</Texto>
        <StatusDaFila />
      </View>
      <View style={estilos.camera}>
        <Leitor
          onLer={(texto) => {
            // A câmera dispara várias vezes por segundo: só a primeira leitura conta.
            if (lido) return;
            setLido(true);
            onLer(texto);
          }}
        />
      </View>
      <View style={estilos.leitorRodape}>
        <Botao variante="secundario" rotulo="Voltar" onPress={onVoltar} />
      </View>
    </View>
  );
}

function TelaResultado({ resultado, agora, onProximo, onInicio }: { resultado: Resultado; agora: number; onProximo: () => void; onInicio: () => void }) {
  const { cartela } = useTema();
  const fundo = resultado.tipo === 'valido' ? cartela.sucessoSuave : resultado.tipo === 'repetido' ? cartela.avisoSuave : cartela.erroSuave;
  const cor = resultado.tipo === 'valido' ? cartela.sucesso : resultado.tipo === 'repetido' ? cartela.aviso : cartela.erro;
  const titulo = resultado.tipo === 'valido'
    ? 'Pode entrar'
    : resultado.tipo === 'repetido'
      ? quando(resultado.anterior.em, agora).startsWith('hoje') ? 'Já entrou hoje' : 'Já entrou'
      : 'Ingresso não reconhecido';
  const participante = resultado.tipo === 'invalido' ? null : resultado.participante;
  const linhas: string[] = [];
  if (resultado.tipo === 'repetido') linhas.push(`Primeiro check-in ${quando(resultado.anterior.em, agora)}, no ${resultado.anterior.portao}.`);
  if (resultado.tipo === 'invalido') linhas.push(TEXTO_INVALIDO[resultado.motivo], 'Peça para abrir o ingresso no app ou busque pelo nome.');
  if (resultado.tipo !== 'invalido' && !participante) linhas.push('Ingresso autêntico, mas o nome ainda não está na lista deste aparelho. Atualize a lista quando tiver internet.');
  const anuncio = [titulo, participante?.nome, ...linhas].filter(Boolean).join('. ');

  // Quem usa leitor de tela na equipe ouve o resultado sem procurar na tela.
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(anuncio);
  }, [anuncio]);

  return (
    <Tela titulo={titulo} rodape={<Botao rotulo={resultado.tipo === 'invalido' ? 'Tentar de novo' : 'Ler o próximo'} onPress={onProximo} />}>
      <View style={[estilos.resultado, { backgroundColor: fundo, borderColor: cor }]}>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><Icone nome={resultado.tipo === 'valido' ? 'sucesso' : resultado.tipo === 'repetido' ? 'aviso' : 'erro'} tamanho={72} cor={cor} /></View>
        {participante ? <Texto variante="tituloGrande" style={[estilos.nome, { color: cartela.texto }]}>{participante.nome}</Texto> : null}
        {participante ? <Texto variante="corpoGrande" style={[estilos.linha, { color: cartela.texto }]}>{participante.tipo}</Texto> : null}
        {linhas.map((linha) => <Texto variante="corpoGrande" key={linha} style={[estilos.linha, { color: cartela.texto }]}>{linha}</Texto>)}
      </View>
      {participante?.recursos.map((rec) => {
        const item = ORIENTACAO_RECURSO[rec];
        return item ? (
          <View key={rec} accessible style={[estilos.recurso, { backgroundColor: cartela.marcaClara, borderColor: cartela.marca }]}>
            <Texto variante="titulo" style={[estilos.recursoTitulo, { color: cartela.marcaForte }]}>{item.precisa}</Texto>
            <Texto variante="corpoGrande" style={[estilos.linha, { color: cartela.texto }]}>{item.onde}</Texto>
          </View>
        ) : null;
      })}
      <Botao variante="texto" rotulo="Voltar ao início" onPress={onInicio} />
    </Tela>
  );
}

function TelaBusca({ onEscolher, onVoltar, agora }: { onEscolher: (participante: Participante) => void; onVoltar: () => void; agora: number }) {
  const { cartela } = useTema();
  const { pacote, primeiraEntrada } = useCredenciamento();
  const [termo, setTermo] = useState('');
  const achados = pacote ? buscarPorNome(pacote, termo) : [];
  return (
    <Tela titulo="Buscar pelo nome" voltar={onVoltar}>
      <CampoTexto rotulo="Nome do participante" placeholder="Digite pelo menos 2 letras" value={termo} onChangeText={setTermo} autoCorrect={false} />
      {termo.trim().length >= 2 ? (
        <Texto variante="corpoGrande" accessibilityLiveRegion="polite" style={[estilos.linha, { color: cartela.textoSuave }]}>
          {achados.length === 0 ? 'Ninguém com esse nome na lista.' : achados.length === 1 ? '1 pessoa encontrada.' : `${achados.length} pessoas encontradas.`}
        </Texto>
      ) : null}
      {achados.map((achado) => ({ participante: achado, entrada: primeiraEntrada(achado.ingressoId) })).map(({ participante, entrada }) => (
        <Tocavel
          key={participante.ingressoId}
          accessibilityRole="button"
          accessibilityLabel={`${participante.nome}, ${participante.tipo}${entrada ? `, já entrou ${quando(entrada.em, agora)}` : ''}`}
          onPress={() => onEscolher(participante)}
          style={({ pressed }) => [estilos.pessoa, { backgroundColor: cartela.superficie, opacity: pressed ? 0.85 : 1 }]}
        >
          <Texto variante="titulo" style={[estilos.recursoTitulo, { color: cartela.texto }]}>{participante.nome}</Texto>
          <Texto variante="corpoGrande" style={[estilos.linha, { color: cartela.textoSuave }]}>{entrada ? `${participante.tipo} · já entrou ${quando(entrada.em, agora)}` : participante.tipo}</Texto>
        </Tocavel>
      ))}
    </Tela>
  );
}

function TelaManual({ participante, onConfirmar, onVoltar }: { participante: Participante; onConfirmar: () => Promise<void>; onVoltar: () => void }) {
  const [conferido, setConferido] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const confirmar = async () => {
    if (!conferido) {
      setErro('Confira um documento com foto antes do check-in manual.');
      return;
    }
    setEnviando(true);
    await onConfirmar();
  };
  return (
    <Tela titulo={participante.nome} rodape={<Botao rotulo="Fazer check-in manual" rotuloCarregando="Registrando…" carregando={enviando} onPress={() => void confirmar()} />}>
      <Botao variante="texto" rotulo="Voltar para a busca" onPress={onVoltar} />
      <Paragrafo>{participante.tipo}</Paragrafo>
      <Paragrafo secundario>O check-in manual fica registrado com o seu nome.</Paragrafo>
      <CaixaMarcar rotulo="Conferi um documento com foto" marcado={conferido} onMudar={(valor) => { setConferido(valor); setErro(null); }} erro={erro} />
    </Tela>
  );
}

const estilos = StyleSheet.create({
  leitor: { flex: 1 },
  leitorTopo: { padding: espaco['4'], paddingTop: espaco['12'], gap: espaco['3'] },
  camera: { flex: 1, marginHorizontal: espaco['4'], borderRadius: raio.lg, overflow: 'hidden' },
  leitorRodape: { padding: espaco['4'] },
  titulo: {},
  resultado: { padding: espaco['6'], borderRadius: raio.lg, borderWidth: 3, gap: espaco['2'], alignItems: 'center' },
  resultadoTitulo: {},
  nome: { textAlign: 'center' },
  linha: { textAlign: 'center' },
  recurso: { padding: espaco['4'], borderRadius: raio.lg, borderWidth: 2, gap: espaco['1'] },
  recursoTitulo: {},
  busca: { minHeight: tamanho.touchLg, paddingHorizontal: espaco['3'], borderBottomWidth: 2, borderTopLeftRadius: raio.sm, borderTopRightRadius: raio.sm },
  pessoa: { padding: espaco['4'], borderRadius: raio.lg, gap: 2 },
});
