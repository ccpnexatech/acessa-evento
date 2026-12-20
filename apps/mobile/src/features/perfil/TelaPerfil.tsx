/** Perfil (D+ do design): quem você é, organizar evento, ajuda, preferências, seus dados (LGPD) e sair. */
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { Avatar, Botao, CaixaMarcar, Cartao, ConfirmacaoDestrutiva, Linha, MensagemErro, OpcaoRadio, Secao, Tela, Texto, useTema } from '@acessa-evento/ui';
import { OPCOES_CONTRASTE } from '../../shared/preferencias/opcoes';
import { avisoDeSaida } from './modelo';

interface Props {
  readonly nome: string;
  /** E-mail da conta, embaixo do nome. */
  readonly email?: string;
  readonly onSair: () => void;
  /** "Montar meu evento" (G1). */
  readonly onOrganizar?: () => void;
  /** Abre as boas-vindas de novo, para mudar contraste, vibração e interesses. */
  readonly onBoasVindas?: () => void;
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

const mensagemDoErro = (erro: unknown, padrao: string) => (erro instanceof Error && erro.message ? erro.message : padrao);

export function TelaPerfil({ nome, email, onSair, onOrganizar, onBoasVindas, onVerEventos, onCredenciamento, onAssistente, onAreas, contarPendentes, onBaixarDados, onExcluirConta, onTermos, onPrivacidade }: Props) {
  const { contraste, definirContraste, vibracaoLigada, definirVibracao } = useTema();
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
    } catch (erro) {
      setErroDados(mensagemDoErro(erro, 'Não deu para baixar agora. Confira a internet e tente de novo.'));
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
    } catch (erro) {
      setErroExcluir(mensagemDoErro(erro, 'Não deu para excluir agora. Confira a internet e tente de novo.'));
    } finally {
      setExcluindo(false);
    }
  };
  const [saida, setSaida] = useState<number | null>(null);
  const pedirSaida = async () => setSaida(await (contarPendentes?.() ?? Promise.resolve(0)).catch(() => 0));
  const aviso = avisoDeSaida(saida ?? 0);
  return (
    <Tela titulo="Perfil">
      <Cartao>
        <View style={estilos.conta} accessible accessibilityLabel={nome ? `Você entrou como ${nome}${email && email !== nome ? `, ${email}` : ''}.` : 'Você entrou.'}>
          <Avatar nome={nome || 'Você'} tamanho={64} />
          <View style={estilos.flex}>
            <Texto variante="titulo">{nome || 'Você'}</Texto>
            {email && email !== nome ? <Texto tom="suave">{email}</Texto> : null}
          </View>
        </View>
      </Cartao>
      {onOrganizar ? (
        <Cartao destaque>
          <Texto variante="subtitulo">Vai organizar um evento?</Texto>
          <Texto tom="suave">Crie em 3 passos, com inscrição, ingresso sem internet e acessibilidade desde o começo.</Texto>
          <Botao variante="secundario" icone="organizar" rotulo="Montar meu evento" onPress={onOrganizar} />
        </Cartao>
      ) : null}
      {onAssistente || onAreas || onCredenciamento || onVerEventos ? (
        <Secao titulo="Ajuda e atalhos">
          {onAssistente ? <Linha icone="ajuda" titulo="Assistente do evento" descricao="Tire dúvidas de acessibilidade sem fila" onPress={onAssistente} /> : null}
          {onAreas ? <Linha icone="equipe" titulo="Minhas áreas" descricao="Equipe, expositor e credenciais" onPress={onAreas} /> : null}
          {onCredenciamento ? <Linha icone="leitor" titulo="Credenciamento" descricao="Ler QR e liberar a entrada" onPress={onCredenciamento} /> : null}
          {onVerEventos ? <Linha icone="agenda" titulo="Ver eventos e inscrições" onPress={onVerEventos} /> : null}
        </Secao>
      ) : null}
      <Secao titulo="Preferências">
        <Texto variante="subtitulo" accessibilityRole="header">Alto contraste</Texto>
        <View accessibilityRole="radiogroup" accessibilityLabel="Alto contraste" style={estilos.grupo}>
          {OPCOES_CONTRASTE.map((opcao) => (
            <OpcaoRadio key={opcao.valor} rotulo={opcao.rotulo} dica={opcao.dica} marcado={opcao.valor === contraste} onPress={() => definirContraste(opcao.valor)} />
          ))}
        </View>
        <CaixaMarcar rotulo="Vibrar de leve ao tocar" dica="A vibração sempre vem junto de um aviso na tela." marcado={vibracaoLigada} onMudar={definirVibracao} />
        {onBoasVindas ? <Linha icone="ajustes" titulo="Rever as boas-vindas" descricao="Contraste, vibração e o que te interessa" onPress={onBoasVindas} /> : null}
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
