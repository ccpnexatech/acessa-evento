/** Dias, busca, filtros e as atividades: só aparece quando já existe programação. */
import type { ComponentProps } from 'react';
import { CampoBusca } from '@acessa-evento/ui';
import { AbasDias } from './AbasDias';
import { ChipsDaAgenda } from './ChipsDaAgenda';
import { ListaDaAgenda } from './ListaDaAgenda';

export function Programacao(props: ComponentProps<typeof ListaDaAgenda>) {
  const { filtros } = props;
  return (
    <>
      <AbasDias dias={filtros.dias} ativo={filtros.dia} aoMudar={filtros.setDia} />
      <CampoBusca rotulo="Buscar palestra ou palestrante" value={filtros.filtro.busca} onChangeText={filtros.buscar} />
      <ChipsDaAgenda filtros={filtros} />
      <ListaDaAgenda {...props} />
    </>
  );
}
