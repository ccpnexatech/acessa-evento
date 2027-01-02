/** Depois de chamar: primeiro a equipe sabe; quando alguém aceita, a página diz quem vem. */
import { PaginaDeEncontro } from '@acessa-evento/ui';
import { emQueLugar } from '../../shared/chamados/tipos';
import type { MeuChamado } from '../../shared/chamados/tipos';

export function AlguemVem({ chamado, onEncerrar, onVoltar }: { readonly chamado: MeuChamado; readonly onVoltar: () => void; readonly onEncerrar: () => void }) {
  const { quemVai, lugar } = chamado;
  const espere = `Fique ${emQueLugar(lugar ?? '')}.`;
  return (
    <PaginaDeEncontro nome={quemVai ?? 'Equipe'} titulo={quemVai ? `${quemVai} vai até você` : 'A equipe já sabe'} texto={quemVai ? espere : `${espere} Esta página avisa quando alguém estiver indo.`}
      acao="Já me acharam" aoConfirmar={onEncerrar} outra="Não preciso mais" aoOutra={onEncerrar} voltar={onVoltar} />
  );
}
