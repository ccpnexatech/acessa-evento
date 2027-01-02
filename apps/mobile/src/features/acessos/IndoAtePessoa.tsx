/** Depois de "Eu vou": a tela inteira diz para onde ir e como falar com a pessoa. */
import { PaginaDeEncontro } from '@acessa-evento/ui';
import { emQueLugar, OUTRO_LUGAR } from '../../shared/chamados/tipos';
import type { ChamadoDaEquipe } from '../../shared/chamados/tipos';
import { lembreteParaQuemVai } from './falaDoChamado';

export function IndoAtePessoa({ chamado, onAchei, onPassar }: { readonly chamado: ChamadoDaEquipe; readonly onAchei: () => void; readonly onPassar: () => void }) {
  const { nome, ajudas } = chamado;
  const lugar = chamado.lugar ?? OUTRO_LUGAR;
  const [preposicao] = emQueLugar(lugar, 'em').split(' ');
  return (
    <PaginaDeEncontro nome={nome} acima={`${nome} espera ${preposicao}`} titulo={lugar.toLocaleLowerCase('pt-BR') === 'outro lugar' ? 'outro lugar' : lugar} {...(lugar === OUTRO_LUGAR ? { texto: 'Mande uma mensagem para saber onde.' } : {})}
      lembrete={lembreteParaQuemVai(ajudas)} acao="Já achei" aoConfirmar={onAchei} outra="Passar para outra pessoa" aoOutra={onPassar} />
  );
}
