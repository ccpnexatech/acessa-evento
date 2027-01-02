/** Antes de mudar um evento que já tem gente: quantas pessoas, o que muda e o aviso que elas recebem. */
import { FolhaQueSobe, ListaDoAntesEDepois } from '@acessa-evento/ui';
import type { Troca } from '@acessa-evento/ui';

interface Props {
  readonly pessoas: number;
  readonly trocas: readonly Troca[];
  readonly enviando: boolean;
  readonly erro: string | null;
  readonly aoConfirmar: () => void;
  readonly aoFechar: () => void;
}

export const FolhaDaMudanca = ({ pessoas, trocas, enviando, erro, aoConfirmar, aoFechar }: Props) => (
  <FolhaQueSobe titulo={pessoas === 1 ? '1 pessoa já tem ingresso' : `${pessoas} pessoas já têm ingresso`} texto={`${pessoas === 1 ? 'Ela recebe' : 'Elas recebem'} um aviso com o que mudou.`}
    onFechar={aoFechar} botao="Mudar e avisar" aoConfirmar={aoConfirmar} carregando={enviando} erro={erro} outro="Deixar como estava" aoOutro={aoFechar}>
    <ListaDoAntesEDepois trocas={trocas} />
  </FolhaQueSobe>
);
