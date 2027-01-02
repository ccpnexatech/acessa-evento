/** Depois de "Eu vou": a tela inteira diz para onde ir e como falar com a pessoa. */
import { PaginaDeEncontro } from '@acessa-evento/ui';
import { naOuNo, OUTRO_LUGAR } from '../../shared/chamados/tipos';
import type { ChamadoDaEquipe } from '../../shared/chamados/tipos';
import { lembreteParaQuemVai } from './falaDoChamado';

export function IndoAtePessoa({ chamado, onAchei, onPassar }: { readonly chamado: ChamadoDaEquipe; readonly onAchei: () => void; readonly onPassar: () => void }) {
  const { nome, ajudas } = chamado;
  const lugar = chamado.lugar ?? OUTRO_LUGAR;
  const preposicao = naOuNo(lugar);
  return (
    <PaginaDeEncontro nome={nome} acima={preposicao ? `${nome} espera ${preposicao}` : `${nome} espera aqui`} titulo={lugar}
      lembrete={lembreteParaQuemVai(ajudas)} acao="Já achei" aoConfirmar={onAchei} outra="Passar para outra pessoa" aoOutra={onPassar} />
  );
}
