/** Chamados: quem está esperando a equipe, do mais antigo para o mais novo. */
import { View } from 'react-native';
import { MensagemErro, Tela, Texto } from '@acessa-evento/ui';
import type { ChamadoDaEquipe } from '../../shared/chamados/tipos';
import { CartaoDoChamado } from './CartaoDoChamado';
import type { ChamadosDoEvento } from './useChamadosDoEvento';

interface Props { readonly fila: ChamadosDoEvento; readonly agora: number; readonly onResponder: (chamado: ChamadoDaEquipe) => void; readonly onSair: () => void }

export function TelaChamados({ fila, agora, onResponder, onSair }: Props) {
  return (
    <Tela titulo="Chamados" voltar={onSair} rotuloVoltar="Fechar" naAba>
      <MensagemErro texto={fila.erro} />
      {fila.chamados.map((chamado) => <CartaoDoChamado key={chamado.id} chamado={chamado} agora={agora} ocupado={fila.enviando} onIr={() => void fila.atender(chamado.id, 'vou')} onResponder={() => onResponder(chamado)} />)}
      {fila.chamados.length ? null : (
        <View className="items-center gap-2 pt-24">
          <Texto accessibilityRole="header" variante="destaque" centro>Ninguém esperando</Texto>
          <Texto variante="corpoGrande" tom="suave" centro>O celular vibra quando alguém chamar.</Texto>
        </View>
      )}
    </Tela>
  );
}
