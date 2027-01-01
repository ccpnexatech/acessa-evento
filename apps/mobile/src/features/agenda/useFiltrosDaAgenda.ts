/** Estado dos filtros da agenda: dia, busca, recursos e favoritas, e as atividades que sobram. */
import { useMemo, useState } from 'react';
import { FILTRO_VAZIO, alternarRecurso, atividadesDoDia, temFiltro } from './filtros';
import { diaInicial, dias as calcularDias } from './tempo';
import type { Atividade, Recurso } from './modelo';
import type { Filtro } from './filtros';

interface Entrada {
  readonly atividades: readonly Atividade[];
  readonly fuso: string;
  readonly favoritas: ReadonlySet<string>;
  readonly agora: () => Date;
}

export function useFiltrosDaAgenda({ atividades, fuso, favoritas, agora }: Entrada) {
  const dias = useMemo(() => calcularDias(atividades, fuso), [atividades, fuso]);
  const [diaEscolhido, setDia] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<Filtro>(FILTRO_VAZIO);
  const dia = diaEscolhido ?? diaInicial(dias, agora(), fuso);
  const visiveis = atividadesDoDia(atividades, { dia, fuso, filtro, favoritas });
  return {
    dias,
    dia,
    setDia,
    filtro,
    visiveis,
    filtrando: temFiltro(filtro),
    buscar: (busca: string) => setFiltro((atual) => ({ ...atual, busca })),
    alternar: (recurso: Recurso) => setFiltro((atual) => ({ ...atual, recursos: alternarRecurso(atual.recursos, recurso) })),
    soFavoritas: (soFavoritas: boolean) => setFiltro((atual) => ({ ...atual, soFavoritas })),
    limpar: () => setFiltro(FILTRO_VAZIO),
  };
}

export type FiltrosDaAgenda = ReturnType<typeof useFiltrosDaAgenda>;
