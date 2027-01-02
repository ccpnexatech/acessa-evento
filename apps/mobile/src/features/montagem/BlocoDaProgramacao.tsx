/** O que começa numa mesma hora, com o alerta de quem se atropela. */
import { CartaoDaAtividade, FileiraDaHora } from '@acessa-evento/ui';
import { alertaDa } from './conflitos';
import { horaDe } from './horas';
import { nomesDe, nomesEmLista, termina } from './programa';
import type { BlocoDaHora, NoRelogio } from './programa';
import { usePrograma } from './usePrograma';

const RECURSO: Readonly<Record<string, string>> = { libras: 'Libras', legenda: 'Legenda', audiodescricao: 'Audiodescrição' };

interface Props { readonly bloco: BlocoDaHora; readonly aoAbrir: (atividade: NoRelogio) => void; readonly aoColocarOutra: () => void }

export function BlocoDaProgramacao({ bloco: { comeca, atividades }, aoAbrir, aoColocarOutra }: Props) {
  const { salas, palestrantes, atividades: todas } = usePrograma();
  return (
    <FileiraDaHora hora={horaDe(comeca)} {...(atividades.length > 1 ? { juntas: `${atividades.length} ao mesmo tempo` } : {})} aoColocarOutra={aoColocarOutra}>
      {atividades.map((atividade) => {
        const ordem = salas.findIndex(({ id }) => id === atividade.salaId);
        const detalhe = [nomesEmLista(nomesDe(atividade.quemFala, palestrantes)), nomesEmLista(atividade.recursos.map((recurso) => RECURSO[recurso] ?? recurso))].filter(Boolean).join('. ');
        return <CartaoDaAtividade key={atividade.id} titulo={atividade.titulo} sala={salas[ordem]?.nome ?? 'Sem sala'} ordemDaSala={ordem < 0 ? null : ordem} ate={horaDe(termina(atividade))} detalhe={detalhe} alerta={alertaDa(atividade, todas, salas, palestrantes)} dividido={atividades.length > 1} onPress={() => aoAbrir(atividade)} />;
      })}
    </FileiraDaHora>
  );
}
