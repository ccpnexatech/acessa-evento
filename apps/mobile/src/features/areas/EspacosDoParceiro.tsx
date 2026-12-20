/** Onde a pessoa é expositora ou parceira, com o atalho para o espaço. */
import { Botao, Secao } from '@acessa-evento/ui';
import { CartaoDeArea } from './CartaoDeArea';
import { papeisPorExtenso } from './modelo';
import type { Participacao } from './modelo';

export function EspacosDoParceiro({ participacoes, onPortal }: { readonly participacoes: readonly Participacao[]; readonly onPortal: (id: string) => void }) {
  if (!participacoes.length) return null;
  return (
    <Secao titulo="Como expositor ou parceiro">
      {participacoes.map((participacao) => (
        <CartaoDeArea key={participacao.id} titulo={participacao.parceiro} linhas={[participacao.evento.nome, participacao.papel ? `Você é ${papeisPorExtenso([participacao.papel]).toLowerCase()}.` : null]}>
          <Botao rotulo={`Abrir o espaço de ${participacao.parceiro}`} onPress={() => onPortal(participacao.id)} />
        </CartaoDeArea>
      ))}
    </Secao>
  );
}
