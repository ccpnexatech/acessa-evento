/** Leva para o evento o que foi lido de um texto: cria as salas e as pessoas que ainda não existem e depois as atividades. */
import { semAcento } from '../../shared/texto';
import { instanteDo } from './horas';
import type { AtividadeLida } from './leitura';
import type { NomeDaLista } from './modelo';
import { useMontagem } from './ProvedorDaMontagem';
import { usePrograma } from './usePrograma';

export function useColocarLidas() {
  const { evento, api, buscarListas } = useMontagem();
  const { salas, palestrantes, dias } = usePrograma();
  /** Acha pelo nome, sem acento; se não existe, cria uma vez só. */
  const porNome = async (nomes: readonly string[], existentes: readonly { readonly id: string; readonly nome: string }[], lista: NomeDaLista, resto: object): Promise<Map<string, string>> => {
    const ids = new Map(existentes.map(({ id, nome }) => [semAcento(nome), id]));
    for (const nome of nomes) if (nome && !ids.has(semAcento(nome))) ids.set(semAcento(nome), await api.criar(evento.slug, lista, { nome, ...resto }));
    return ids;
  };
  return async (lidas: readonly AtividadeLida[]): Promise<void> => {
    const idsDasSalas = await porNome(lidas.map(({ sala }) => sala), salas, 'salas', {});
    const idsDasPessoas = await porNome(lidas.flatMap(({ quemFala }) => quemFala), palestrantes, 'palestrantes', { situacao: 'falta_convidar' });
    for (const { dia, comeca, dura, titulo, sala, quemFala } of lidas) {
      const noEvento = Math.min(dia, dias - 1);
      const salaId = idsDasSalas.get(semAcento(sala));
      await api.criar(evento.slug, 'atividades', {
        titulo, inicio: instanteDo(evento.inicio, noEvento, comeca), fim: instanteDo(evento.inicio, noEvento, comeca + dura), publicada: true,
        ...(salaId ? { salaId } : {}), quemFala: quemFala.flatMap((nome) => idsDasPessoas.get(semAcento(nome)) ?? []),
      });
    }
    await buscarListas('atividades', 'salas', 'palestrantes');
  };
}
