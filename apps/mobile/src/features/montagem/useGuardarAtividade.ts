/** Guarda uma atividade: cria quem ainda não está na lista, empurra as seguintes se for preciso e leva tudo para a API. */
import { instanteDo } from './horas';
import type { Valores } from './modelo';
import type { Conflito } from './conflitos';
import type { NoRelogio } from './programa';
import { useMontagem } from './ProvedorDaMontagem';
import { usePrograma } from './usePrograma';

const LISTA = 'atividades';

export function useGuardarAtividade() {
  const { evento, api, buscarListas } = useMontagem();
  const { atividades } = usePrograma();
  const horario = (dia: number, comeca: number, dura: number): Valores => ({ inicio: instanteDo(evento.inicio, dia, comeca), fim: instanteDo(evento.inicio, dia, comeca + dura) });
  const guardar = async (atividade: NoRelogio, outraPessoa: string, { empurradas }: Pick<Conflito, 'empurradas'>): Promise<void> => {
    const nome = outraPessoa.trim();
    const quemFala = [...atividade.quemFala, ...(nome ? [await api.criar(evento.slug, 'palestrantes', { nome, situacao: 'falta_convidar' })] : [])];
    for (const { id, comeca } of empurradas) {
      const outra = atividades.find((candidata) => candidata.id === id);
      if (outra) await api.mudar(evento.slug, LISTA, id, horario(outra.dia, comeca, outra.dura));
    }
    const valores = { titulo: atividade.titulo.trim(), ...horario(atividade.dia, atividade.comeca, atividade.dura), ...(atividade.salaId ? { salaId: atividade.salaId } : {}), quemFala, recursos: atividade.recursos };
    if (atividade.id) await api.mudar(evento.slug, LISTA, atividade.id, valores);
    else await api.criar(evento.slug, LISTA, { ...valores, publicada: true });
    await buscarListas(LISTA, 'palestrantes');
  };
  const tirar = async (id: string): Promise<void> => { await api.tirar(evento.slug, LISTA, id); await buscarListas(LISTA); };
  return { guardar, tirar };
}
