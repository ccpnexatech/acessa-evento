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
import { buscarPorNome } from './modelo';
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
  const c = useCredenciamento();
  const [modo, setModo] = useState<Modo>({ tela: 'inicio' });

  const mostrar = (resultado: Resultado, voltarPara: 'leitor' | 'busca') => {
    vibrar(resultado.tipo);
    setModo({ tela: 'resultado', resultado, voltarPara });
  };

  if (!c.pacote) {
    return (
      <Tela titulo="Credenciamento" voltar={onSair}>
        {c.carregando ? <Carregando rotulo="Baixando a lista do evento" /> : null}
        <MensagemErro texto={c.erro} />
        {!c.carregando ? (
          <>
            <Paragrafo>Precisamos de internet uma vez para baixar a lista do evento. Depois, o leitor funciona sem conexão.</Paragrafo>
            <Botao rotulo="Baixar a lista" onPress={() => void c.baixarPacote()} />
          </>
        ) : null}
      </Tela>
    );
  }

  if (modo.tela === 'leitor') {
    return <TelaLeitor Leitor={Leitor} onLer={async (t) => mostrar(await c.ler(t), 'leitor')} onVoltar={() => setModo({ tela: 'inicio' })} />;
  }
  if (modo.tela === 'resultado') {
    return <TelaResultado resultado={modo.resultado} agora={agora()} onProximo={() => setModo({ tela: modo.voltarPara })} onInicio={() => setModo({ tela: 'inicio' })} />;
  }
  if (modo.tela === 'busca') {
    return <TelaBusca onEscolher={(p) => setModo({ tela: 'manual', participante: p })} onVoltar={() => setModo({ tela: 'inicio' })} agora={agora()} />;
  }
  if (modo.tela === 'manual') {
    return (
      <TelaManual
        participante={modo.participante}
        onConfirmar={async () => mostrar(await c.checkinManual(modo.participante.ingressoId), 'busca')}
        onVoltar={() => setModo({ tela: 'busca' })}
      />
    );
  }
  return <TelaInicio onLer={() => setModo({ tela: 'leitor' })} onBuscar={() => setModo({ tela: 'busca' })} onSair={onSair} />;
}

function StatusFila() {
  const { cartela } = useTema();
  const { naFila, conexao } = useCredenciamento();
  const texto = naFila === 0
    ? conexao === 'offline' ? 'Sem internet. Nada na fila.' : 'Tudo enviado.'
    : `${naFila} na fila${conexao === 'offline' ? '. Enviamos quando a internet voltar.' : '. Enviando…'}`;
  const pendente = naFila > 0 || conexao === 'offline';
  return (
    <View accessibilityLiveRegion="polite" style={[estilos.status, { backgroundColor: pendente ? cartela.avisoSuave : cartela.sucessoSuave }]}>
      <Texto variante="subtitulo" style={[estilos.statusTexto, { color: pendente ? cartela.aviso : cartela.sucesso }]}>{texto}</Texto>
    </View>
  );
}

function TelaInicio({ onLer, onBuscar, onSair }: { onLer: () => void; onBuscar: () => void; onSair: () => void }) {
  const c = useCredenciamento();
  const pacote = c.pacote;
  if (!pacote) return null;
  const baixada = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(pacote.geradoEm));
  return (
    <Tela titulo="Credenciamento" rodape={<Botao rotulo="Ler QR" onPress={onLer} />} voltar={onSair}>
      <Paragrafo>{pacote.evento.nome}</Paragrafo>
      <StatusFila />
      <MensagemErro texto={c.erro} />
      <CampoTexto rotulo="Portão" dica="Aparece no relatório e para quem já entrou." value={c.portao} onChangeText={c.definirPortao} maxLength={40} />
      <Botao variante="secundario" rotulo="Buscar pelo nome" onPress={onBuscar} />
      <Paragrafo secundario>{`Lista com ${pacote.participantes.length === 1 ? '1 participante' : `${pacote.participantes.length} participantes`}, baixada às ${baixada}.`}</Paragrafo>
      <Botao variante="texto" rotulo="Atualizar a lista" onPress={() => void c.sincronizar().then(c.baixarPacote)} />
      <Paragrafo secundario>Não saia da conta com check-ins na fila: eles só existem neste aparelho até serem enviados.</Paragrafo>
    </Tela>
  );
}

function TelaLeitor({ Leitor, onLer, onVoltar }: { Leitor: ComponentType<PropsLeitor>; onLer: (t: string) => void; onVoltar: () => void }) {
  const { cartela } = useTema();
  const [lido, setLido] = useState(false);
  return (
    <View style={[estilos.leitor, { backgroundColor: cartela.fundo }]}>
      <View style={estilos.leitorTopo}>
        <Texto variante="tituloGrande" accessibilityRole="header" style={[estilos.titulo, { color: cartela.texto }]}>Aponte para o QR</Texto>
        <StatusFila />
      </View>
      <View style={estilos.camera}>
        <Leitor
          onLer={(t) => {
            // A câmera dispara várias vezes por segundo: só a primeira leitura conta.
            if (lido) return;
            setLido(true);
            onLer(t);
          }}
        />
      </View>
      <View style={estilos.leitorRodape}>
        <Botao variante="secundario" rotulo="Voltar" onPress={onVoltar} />
      </View>
    </View>
  );
}

function TelaResultado({ resultado: r, agora, onProximo, onInicio }: { resultado: Resultado; agora: number; onProximo: () => void; onInicio: () => void }) {
  const { cartela } = useTema();
  const fundo = r.tipo === 'valido' ? cartela.sucessoSuave : r.tipo === 'repetido' ? cartela.avisoSuave : cartela.erroSuave;
  const cor = r.tipo === 'valido' ? cartela.sucesso : r.tipo === 'repetido' ? cartela.aviso : cartela.erro;
  const titulo = r.tipo === 'valido'
    ? 'Pode entrar'
    : r.tipo === 'repetido'
      ? quando(r.anterior.em, agora).startsWith('hoje') ? 'Já entrou hoje' : 'Já entrou'
      : 'Ingresso não reconhecido';
  const participante = r.tipo === 'invalido' ? null : r.participante;
  const linhas: string[] = [];
  if (r.tipo === 'repetido') linhas.push(`Primeiro check-in ${quando(r.anterior.em, agora)}, no ${r.anterior.portao}.`);
  if (r.tipo === 'invalido') linhas.push(TEXTO_INVALIDO[r.motivo], 'Peça para abrir o ingresso no app ou busque pelo nome.');
  if (r.tipo !== 'invalido' && !participante) linhas.push('Ingresso autêntico, mas o nome ainda não está na lista deste aparelho. Atualize a lista quando tiver internet.');
  const anuncio = [titulo, participante?.nome, ...linhas].filter(Boolean).join('. ');

  // Quem usa leitor de tela na equipe ouve o resultado sem procurar na tela.
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(anuncio);
  }, [anuncio]);

  return (
    <Tela titulo={titulo} rodape={<Botao rotulo={r.tipo === 'invalido' ? 'Tentar de novo' : 'Ler o próximo'} onPress={onProximo} />}>
      <View style={[estilos.resultado, { backgroundColor: fundo, borderColor: cor }]}>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><Icone nome={r.tipo === 'valido' ? 'sucesso' : r.tipo === 'repetido' ? 'aviso' : 'erro'} tamanho={72} cor={cor} /></View>
        {participante ? <Texto variante="tituloGrande" style={[estilos.nome, { color: cartela.texto }]}>{participante.nome}</Texto> : null}
        {participante ? <Texto variante="corpoGrande" style={[estilos.linha, { color: cartela.texto }]}>{participante.tipo}</Texto> : null}
        {linhas.map((l) => <Texto variante="corpoGrande" key={l} style={[estilos.linha, { color: cartela.texto }]}>{l}</Texto>)}
      </View>
      {participante?.recursos.map((rec) => {
        const o = ORIENTACAO_RECURSO[rec];
        return o ? (
          <View key={rec} accessible style={[estilos.recurso, { backgroundColor: cartela.marcaClara, borderColor: cartela.marca }]}>
            <Texto variante="titulo" style={[estilos.recursoTitulo, { color: cartela.marcaForte }]}>{o.precisa}</Texto>
            <Texto variante="corpoGrande" style={[estilos.linha, { color: cartela.texto }]}>{o.onde}</Texto>
          </View>
        ) : null;
      })}
      <Botao variante="texto" rotulo="Voltar ao início" onPress={onInicio} />
    </Tela>
  );
}

function TelaBusca({ onEscolher, onVoltar, agora }: { onEscolher: (p: Participante) => void; onVoltar: () => void; agora: number }) {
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
      {achados.map((p) => ({ p, entrada: primeiraEntrada(p.ingressoId) })).map(({ p, entrada }) => (
        <Tocavel
          key={p.ingressoId}
          accessibilityRole="button"
          accessibilityLabel={`${p.nome}, ${p.tipo}${entrada ? `, já entrou ${quando(entrada.em, agora)}` : ''}`}
          onPress={() => onEscolher(p)}
          style={({ pressed }) => [estilos.pessoa, { backgroundColor: cartela.superficie, opacity: pressed ? 0.85 : 1 }]}
        >
          <Texto variante="titulo" style={[estilos.recursoTitulo, { color: cartela.texto }]}>{p.nome}</Texto>
          <Texto variante="corpoGrande" style={[estilos.linha, { color: cartela.textoSuave }]}>{entrada ? `${p.tipo} · já entrou ${quando(entrada.em, agora)}` : p.tipo}</Texto>
        </Tocavel>
      ))}
    </Tela>
  );
}

function TelaManual({ participante: p, onConfirmar, onVoltar }: { participante: Participante; onConfirmar: () => Promise<void>; onVoltar: () => void }) {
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
    <Tela titulo={p.nome} rodape={<Botao rotulo="Fazer check-in manual" rotuloCarregando="Registrando…" carregando={enviando} onPress={() => void confirmar()} />}>
      <Botao variante="texto" rotulo="Voltar para a busca" onPress={onVoltar} />
      <Paragrafo>{p.tipo}</Paragrafo>
      <Paragrafo secundario>O check-in manual fica registrado com o seu nome.</Paragrafo>
      <CaixaMarcar rotulo="Conferi um documento com foto" marcado={conferido} onMudar={(v) => { setConferido(v); setErro(null); }} erro={erro} />
    </Tela>
  );
}

const estilos = StyleSheet.create({
  status: { padding: espaco['3'], borderRadius: raio.md },
  statusTexto: {},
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
