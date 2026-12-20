/** Textos dos pontos de leitura e da lista baixada do leitor: regras puras, sem React. */
import type { PacoteAcessos, Ponto, Zona } from './modelo';
import { listaBaixada } from '../../shared/portao/lista';

export function descricaoDoPonto(ponto: Ponto, zonas: readonly Zona[]): string {
  const lugar = ponto.zonaId === null ? 'Entrada do evento' : zonas.find((zona) => zona.id === ponto.zonaId)?.nome ?? 'Área';
  return `${lugar} · ${ponto.modo === 'entrada_unica' ? 'vale a primeira entrada' : 'conta toda passagem'}`;
}

export const resumoDaLista = (pacote: Pick<PacoteAcessos, 'credenciais' | 'geradoEm'>): string =>
  listaBaixada(pacote.credenciais.length, 'credencial', 'credenciais', pacote.geradoEm);
