/** Onde a pessoa é expositora ou parceira, com o atalho para o espaço. */
import { Bloco, Linha, Secao } from '@acessa-evento/ui';
import { papeisPorExtenso } from './modelo';
import type { Participacao } from './modelo';

export function EspacosDoParceiro({ participacoes, onPortal }: { readonly participacoes: readonly Participacao[]; readonly onPortal: (id: string) => void }) {
  if (!participacoes.length) return null;
  return (
    <Secao titulo="Como expositor ou parceiro">
      <Bloco>
        {participacoes.map(({ id, parceiro, evento, papel }) => (
          <Linha key={id} icone="estande" titulo={parceiro} rotulo={`Abrir o espaço de ${parceiro}`} descricao={[evento.nome, papel ? papeisPorExtenso([papel]) : null].filter(Boolean).join(', ')} onPress={() => onPortal(id)} />
        ))}
      </Bloco>
    </Secao>
  );
}
