/** Ajuda: conta, atalhos da conta, preferências de acessibilidade, seus dados (LGPD) e sair. */
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { useTema } from '../../shared/tema/TemaProvider';
import type { PreferenciaContraste } from '../../shared/tema/TemaProvider';
import { Avatar, Botao, Cartao, ConfirmacaoDestrutiva, Linha, MensagemErro, OpcaoRadio, Secao, Tela, Texto } from '../../shared/ui/componentes';

const OPCOES: readonly { valor: PreferenciaContraste; rotulo: string; dica: string }[] = [
  { valor: 'sistema', rotulo: 'Como o sistema', dica: 'Segue o ajuste de contraste do aparelho.' },
  { valor: 'ligado', rotulo: 'Sempre ligado', dica: 'Preto e branco, bordas fortes.' },
  { valor: 'desligado', rotulo: 'Desligado', dica: 'Cores do evento.' },
];

interface Props {
  readonly nome: string;
  readonly onSair: () => void;
  readonly onVerEventos?: () => void;
  /** Só aparece para quem é da equipe de credenciamento. */
  readonly onCredenciamento?: () => void;
  readonly onAssistente?: () => void;
  /** Equipe, organização, expositor e credenciais: as outras visões da mesma conta. */
  readonly onAreas?: () => void;
  /** Quantos check-ins e leituras deste aparelho ainda não foram enviados (somem ao sair). */
  readonly contarPendentes?: () => Promise<number>;
  /** Baixa tudo o que a API guarda sobre a pessoa e abre o menu de compartilhar (relatório F3). */
  readonly onBaixarDados?: () => Promise<void>;
  /** Exclui a conta no servidor; a tela só some se der certo. */
  readonly onExcluirConta?: () => Promise<void>;
  readonly onTermos?: () => void;
  readonly onPrivacidade?: () => void;
}

const falha = (e: unknown, padrao: string) => (e instanceof Error && e.message ? e.message : padrao);

/** Texto da confirmação de saída. Com fila pendente, diz quantas entradas se perdem (relatório U4). */
export function avisoDeSaida(pendentes: number): { titulo: string; mensagem: string; confirmar: string } {
  if (pendentes > 0) {
    const n = pendentes === 1 ? '1 entrada registrada neste celular ainda não foi enviada' : `${pendentes} entradas registradas neste celular ainda não foram enviadas`;
    return {
      titulo: 'Há entradas na fila',
      mensagem: `${n}. Se sair agora, elas se perdem. Conecte à internet e espere a fila zerar antes de sair.`,
      confirmar: 'Sair e perder a fila',
    };
  }
  return { titulo: 'Sair da conta?', mensagem: 'Seu ingresso e as listas da equipe saem deste celular. Para voltar, basta entrar de novo com o seu e-mail.', confirmar: 'Sair' };
}

export function TelaAjuda({ nome, onSair, onVerEventos, onCredenciamento, onAssistente, onAreas, contarPendentes, onBaixarDados, onExcluirConta, onTermos, onPrivacidade }: Props) {
  const { contraste, definirContraste } = useTema();
  const [baixando, setBaixando] = useState(false);
  const [erroDados, setErroDados] = useState<string | null>(null);
  const [excluir, setExcluir] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [erroExcluir, setErroExcluir] = useState<string | null>(null);
  const baixar = async () => {
    if (!onBaixarDados || baixando) return;
    setErroDados(null);
    setBaixando(true);
    try {
      await onBaixarDados();
    } catch (e) {
      setErroDados(falha(e, 'Não deu para baixar agora. Confira a internet e tente de novo.'));
    } finally {
      setBaixando(false);
    }
  };
  const confirmarExclusao = async () => {
    if (!onExcluirConta) return;
    setErroExcluir(null);
    setExcluindo(true);
    try {
      await onExcluirConta();
      setExcluir(false);
    } catch (e) {
      setErroExcluir(falha(e, 'Não deu para excluir agora. Confira a internet e tente de novo.'));
    } finally {
      setExcluindo(false);
    }
  };
  const [saida, setSaida] = useState<number | null>(null);
  const pedirSaida = async () => setSaida(await (contarPendentes?.() ?? Promise.resolve(0)).catch(() => 0));
  const aviso = avisoDeSaida(saida ?? 0);
  return (
    <Tela titulo="Ajuda">
      <Cartao>
        <View style={estilos.conta}>
          <Avatar nome={nome || 'Você'} tamanho={48} />
          <Texto variante="corpoGrande" style={estilos.flex}>{nome ? `Você entrou como ${nome}.` : 'Você entrou.'}</Texto>
        </View>
      </Cartao>
      {onAssistente || onAreas || onCredenciamento || onVerEventos ? (
        <Secao titulo="Atalhos">
          {onAssistente ? <Linha icone="ajuda" titulo="Assistente do evento" descricao="Tire dúvidas de acessibilidade sem fila" onPress={onAssistente} /> : null}
          {onAreas ? <Linha icone="equipe" titulo="Minhas áreas" descricao="Equipe, expositor e credenciais" onPress={onAreas} /> : null}
          {onCredenciamento ? <Linha icone="leitor" titulo="Credenciamento" descricao="Ler QR e liberar a entrada" onPress={onCredenciamento} /> : null}
          {onVerEventos ? <Linha icone="agenda" titulo="Ver eventos e inscrições" onPress={onVerEventos} /> : null}
        </Secao>
      ) : null}
      <Secao titulo="Alto contraste">
        <View accessibilityRole="radiogroup" accessibilityLabel="Alto contraste" style={estilos.grupo}>
          {OPCOES.map((o) => (
            <OpcaoRadio key={o.valor} rotulo={o.rotulo} dica={o.dica} marcado={o.valor === contraste} onPress={() => definirContraste(o.valor)} />
          ))}
        </View>
      </Secao>
      {onBaixarDados || onExcluirConta || onTermos || onPrivacidade ? (
        <Secao titulo="Seus dados">
          {onBaixarDados ? (
            <Linha icone="baixar" titulo={baixando ? 'Preparando seus dados…' : 'Baixar meus dados'} descricao="Um arquivo com tudo o que guardamos sobre você" onPress={() => void baixar()} />
          ) : null}
          {onTermos ? <Linha icone="documento" titulo="Termos de uso" onPress={onTermos} /> : null}
          {onPrivacidade ? <Linha icone="cadeado" titulo="Política de privacidade" onPress={onPrivacidade} /> : null}
          {onExcluirConta ? <Linha icone="excluir" titulo="Excluir minha conta" descricao="Apaga sua conta e seus ingressos" onPress={() => setExcluir(true)} /> : null}
          <MensagemErro texto={erroDados} />
        </Secao>
      ) : null}
      <Botao variante="secundario" icone="sair" rotulo="Sair" onPress={() => void pedirSaida()} />
      <ConfirmacaoDestrutiva
        visivel={excluir}
        titulo="Excluir sua conta?"
        mensagem="Seus ingressos, inscrições e pedidos de acessibilidade são apagados e não dá para desfazer. Os registros de compra ficam 5 anos sem o seu nome, e os de acesso 6 meses em sigilo, porque a lei exige."
        rotuloConfirmar="Excluir conta"
        carregando={excluindo}
        onCancelar={() => {
          setExcluir(false);
          setErroExcluir(null);
        }}
        onConfirmar={() => void confirmarExclusao()}
      >
        <MensagemErro texto={erroExcluir} />
      </ConfirmacaoDestrutiva>
      <ConfirmacaoDestrutiva
        visivel={saida !== null}
        titulo={aviso.titulo}
        mensagem={aviso.mensagem}
        rotuloConfirmar={aviso.confirmar}
        rotuloCancelar={saida ? 'Ficar e enviar depois' : 'Cancelar'}
        onCancelar={() => setSaida(null)}
        onConfirmar={() => {
          setSaida(null);
          onSair();
        }}
      />
    </Tela>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  conta: { flexDirection: 'row', alignItems: 'center', gap: espaco['3'] },
  grupo: { gap: espaco['2'] },
});
