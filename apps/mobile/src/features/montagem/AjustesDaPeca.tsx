/** Os ajustes de uma peça: já vêm prontos, e cada toque guarda na hora. */
import { Bloco, Interruptor } from '@acessa-evento/ui';
import { estaLigado, trocarAjuste } from './ajustes';
import { useMontagem } from './ProvedorDaMontagem';
import type { ConfiguracaoDaPeca } from './textos';

interface Props { readonly peca: string; readonly ajustes: ConfiguracaoDaPeca['ajustes'] }

export function AjustesDaPeca({ peca, ajustes }: Props) {
  const { evento, ajustar } = useMontagem();
  const trocar = (posicao: number, padrao: boolean) => {
    const novos = trocarAjuste(evento.ajustes, peca, posicao, padrao);
    // "Menor entra só com responsável" também é lido na inscrição, num campo só dele.
    ajustar({ ajustes: novos, ...(peca === 'idade' && posicao === 0 ? { menorComResponsavel: estaLigado(novos, peca, posicao, padrao) } : {}) });
  };
  return <Bloco>{ajustes.map(({ texto, ligado }, posicao) => <Interruptor key={texto} rotulo={texto} ligado={estaLigado(evento.ajustes, peca, posicao, ligado)} onMudar={() => trocar(posicao, ligado)} />)}</Bloco>;
}
