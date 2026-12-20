/** Equipe do expositor e as credenciais que o responsável emite. */
import { Botao, Paragrafo, Secao } from '@acessa-evento/ui';
import type { ApiAreas } from './api';
import { CartaoDeArea } from './CartaoDeArea';
import { papeisPorExtenso } from './modelo';
import type { Portal } from './modelo';
import { temCredencial, textoDasCredenciais } from './portal';
import type { AcaoDoPortal } from './useAcaoDoPortal';

interface PropsEquipe {
  readonly api: ApiAreas;
  readonly id: string;
  readonly portal: Portal;
  readonly responsavel: boolean;
  readonly acao: AcaoDoPortal;
}

export function EquipeDoPortal({ api, id, portal, responsavel, acao }: PropsEquipe) {
  return (
    <Secao titulo="Equipe e credenciais">
      <Paragrafo>{textoDasCredenciais(portal)}</Paragrafo>
      {portal.equipe.map((membro) => (
        <CartaoDeArea key={membro.pessoaId} titulo={membro.nome} linhas={[papeisPorExtenso([membro.papel]), temCredencial(membro) ? 'Credencial emitida.' : 'Sem credencial.']}>
          {responsavel && !temCredencial(membro) ? (
            <Botao variante="secundario" rotulo={`Emitir credencial de ${membro.nome}`} carregando={acao.ocupado === membro.pessoaId}
              onPress={() => void acao.fazer(membro.pessoaId, () => api.emitirCredencial(id, membro.pessoaId), `Credencial de ${membro.nome} emitida. O QR aparece no app dela.`)} />
          ) : null}
        </CartaoDeArea>
      ))}
    </Secao>
  );
}
