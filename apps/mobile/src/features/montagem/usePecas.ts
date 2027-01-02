/** Colocar e tirar peças, e dizer quanto já foi preenchido em cada uma. */
import { quantosHa } from './aparencia';
import { semAjustesDa } from './ajustes';
import { itensDa, listaDa } from './itens';
import { useMontagem } from './ProvedorDaMontagem';
import { configuracaoDa } from './textos';
import type { NomeDaLista } from './modelo';

const COM_LISTA_PROPRIA: Readonly<Record<string, NomeDaLista>> = { programacao: 'atividades', salas: 'salas', palestrantes: 'palestrantes' };

export function usePecas() {
  const { evento, listas, ajustar, alterar, buscarListas, api } = useMontagem();
  const total = (peca: string): number => (COM_LISTA_PROPRIA[peca] ? listas[COM_LISTA_PROPRIA[peca]].length : itensDa(peca, listas).length);
  const situacao = (peca: string): string => {
    const quantos = total(peca);
    return quantos ? quantosHa(peca, quantos) : configuracaoDa(peca) && !configuracaoDa(peca)?.campos ? 'Funcionando' : 'Falta preencher';
  };
  const alternar = (peca: string): void => {
    const tem = evento.pecas.includes(peca);
    ajustar({ pecas: tem ? evento.pecas.filter((outra) => outra !== peca) : [...evento.pecas, peca] });
    // O que já foi preenchido antes volta junto com a peça.
    if (!tem) void buscarListas(COM_LISTA_PROPRIA[peca] ?? listaDa(peca)).catch(() => undefined);
  };
  /** Tira a peça e o que foi colocado nela. Gente da equipe só sai uma por uma. */
  const esvaziar = async (peca: string): Promise<void> => {
    if (peca !== 'equipe') await Promise.all(itensDa(peca, listas).map(({ id }) => api.tirar(evento.slug, listaDa(peca), id)));
    await alterar({ pecas: evento.pecas.filter((outra) => outra !== peca), ajustes: semAjustesDa(evento.ajustes, peca) });
    await buscarListas(listaDa(peca));
  };
  return { situacao, alternar, esvaziar };
}
