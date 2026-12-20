/** Ajuda: conta, atalhos da conta, preferências de acessibilidade e sair. */
import { StyleSheet, View } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { useTema } from '../../shared/tema/TemaProvider';
import type { PreferenciaContraste } from '../../shared/tema/TemaProvider';
import { Avatar, Botao, Cartao, Linha, OpcaoRadio, Secao, Tela, Texto } from '../../shared/ui/componentes';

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
}

export function TelaAjuda({ nome, onSair, onVerEventos, onCredenciamento, onAssistente, onAreas }: Props) {
  const { contraste, definirContraste } = useTema();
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
      <Botao variante="secundario" icone="sair" rotulo="Sair" onPress={onSair} />
    </Tela>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  conta: { flexDirection: 'row', alignItems: 'center', gap: espaco['3'] },
  grupo: { gap: espaco['2'] },
});
