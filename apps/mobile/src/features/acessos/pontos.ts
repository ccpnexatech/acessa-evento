/** Textos dos pontos de leitura e da lista baixada do leitor: regras puras, sem React. */
import type { Credencial, LeituraLocal, PacoteAcessos, Ponto, Zona } from './modelo';
import { listaBaixada } from '../../shared/portao/lista';

export function descricaoDoPonto(ponto: Ponto, zonas: readonly Zona[]): string {
  const lugar = ponto.zonaId === null ? 'Entrada do evento' : zonas.find((zona) => zona.id === ponto.zonaId)?.nome ?? 'Área';
  return `${lugar} · ${ponto.modo === 'entrada_unica' ? 'vale a primeira entrada' : 'conta toda passagem'}`;
}

export const resumoDaLista = (pacote: Pick<PacoteAcessos, 'credenciais' | 'geradoEm'>): string =>
  listaBaixada(pacote.credenciais.length, 'credencial', 'credenciais', pacote.geradoEm);

/** Pessoas que já entraram: as que a lista baixada diz e as liberadas por este aparelho, cada uma uma vez. */
export function quantosEntraram(credenciais: readonly Credencial[], feitas: readonly LeituraLocal[]): number {
  const entraram = new Set(credenciais.filter((credencial) => credencial.entrada).map((credencial) => credencial.id));
  for (const leitura of feitas) if (leitura.resultado === 'liberado') entraram.add(leitura.credencialId);
  return entraram.size;
}
