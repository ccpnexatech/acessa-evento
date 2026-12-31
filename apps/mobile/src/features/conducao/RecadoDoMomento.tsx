/** O que a situação do evento quer dizer para quem organiza. */
import { Aviso } from '@acessa-evento/ui';
import type { Momento } from './modelo';

export function RecadoDoMomento({ momento }: { readonly momento: Momento }) {
  if (momento === 'rascunho') return <Aviso titulo="Só você vê este evento">Abra as inscrições quando estiver pronto.</Aviso>;
  if (momento === 'conferencia') return <Aviso titulo="Estamos conferindo">Uma pessoa do Picote olha o primeiro evento de cada organizador. Depois disso, ele abre sozinho, e os próximos abrem na hora.</Aviso>;
  if (momento === 'cancelado') return <Aviso tom="erro" titulo="Este evento foi cancelado">Quem ia já foi avisado.</Aviso>;
  return null;
}
