/** Ajuda: conta, atalhos da conta, preferências de acessibilidade e sair. */
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { useTema } from '../../shared/tema/TemaProvider';
import type { PreferenciaContraste } from '../../shared/tema/TemaProvider';
import { Avatar, Botao, Cartao, ConfirmacaoDestrutiva, Linha, OpcaoRadio, Secao, Tela, Texto } from '../../shared/ui/componentes';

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
}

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

export function TelaAjuda({ nome, onSair, onVerEventos, onCredenciamento, onAssistente, onAreas, contarPendentes }: Props) {
  const { contraste, definirContraste } = useTema();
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
      <Botao variante="secundario" icone="sair" rotulo="Sair" onPress={() => void pedirSaida()} />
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
