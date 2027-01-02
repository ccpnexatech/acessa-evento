/** "O que você quer saber": quais avisos chegam e como (ADR 0060). */
import { Bloco, Interruptor, Secao, Tela, Texto, useTema } from '@acessa-evento/ui';
import type { Cofre } from '../../shared/armazenamento/cofre';
import { useEscolhaGuardada } from '../../shared/hooks/useEscolhaGuardada';
import { CHAVE_DA_ESCOLHA, COMO_CHEGA, ESCOLHA_PADRAO, ESCOLHAS, estaNaEscolha, trocarNaEscolha } from './escolhaDosAvisos';

export function TelaEscolherAvisos({ cofre, onVoltar }: { readonly cofre: Cofre; readonly onVoltar: () => void }) {
  const [guardado, guardar] = useEscolhaGuardada(cofre, CHAVE_DA_ESCOLHA, ESCOLHA_PADRAO);
  const { vibracaoLigada, definirVibracao } = useTema();
  const linha = ({ id, nome, texto }: { readonly id: string; readonly nome: string; readonly texto: string }) => (
    <Interruptor key={id} rotulo={nome} dica={texto} ligado={estaNaEscolha(guardado, id)} onMudar={() => guardar(trocarNaEscolha(guardado, id))} />
  );
  return (
    <Tela titulo="O que você quer saber" voltar={onVoltar}>
      <Bloco>{ESCOLHAS.map(linha)}</Bloco>
      <Secao titulo="Como chega">
        <Bloco><Interruptor rotulo="Vibrar" dica="Um toque quando algo muda" ligado={vibracaoLigada} onMudar={definirVibracao} />{COMO_CHEGA.map(linha)}</Bloco>
      </Secao>
      <Texto variante="legenda" tom="suave" className="px-1.5">Cancelamento e mudança de dia ou de lugar vão também para o seu e-mail, mesmo com tudo desligado. Por enquanto os avisos aparecem dentro do app; no alto do celular, numa próxima versão.</Texto>
    </Tela>
  );
}
