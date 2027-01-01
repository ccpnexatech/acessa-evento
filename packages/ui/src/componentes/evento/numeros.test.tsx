/** A plateia conta gente sem mentir, e as peças grandes do evento dizem tudo ao leitor de tela (ADR 0058). */
import type { ReactElement } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProvedorKit } from '../../tema/ProvedorKit.tsx';
import { Conquista } from './Conquista.tsx';
import { NumeroGigante } from './NumeroGigante.tsx';
import { lugaresOcupados } from './Plateia.tsx';

const noKit = (peca: ReactElement) => render(<ProvedorKit>{peca}</ProvedorKit>);

describe('Plateia', () => {
  it('uma pessoa já acende um lugar, e só a lotação acende todos', () => {
    expect(lugaresOcupados(0, 100)).toBe(0);
    expect(lugaresOcupados(1, 1000)).toBe(1);
    expect(lugaresOcupados(999, 1000)).toBe(39);
    expect(lugaresOcupados(1000, 1000)).toBe(40);
    expect(lugaresOcupados(3, 0)).toBe(0);
  });
});

it('o número gigante é lido junto com a frase', async () => {
  await noKit(<NumeroGigante numero={128} frase="pessoas vão" cor="#ffffff" />);
  expect(screen.getByRole('header', { name: '128 pessoas vão' })).toBeTruthy();
});

it('a chegada diz o nome, comemora e fecha', async () => {
  const aoFechar = jest.fn();
  await noKit(<Conquista titulo="Bia, você vai!" texto="Seu lugar está guardado." evento={{ nome: 'Sarau', arte: 'cordel' }} pessoa="Bia" quando="24 de jan" aoFechar={aoFechar}>{null}</Conquista>);
  expect(screen.getByRole('header', { name: 'Bia, você vai!' })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Fechar' }));
  expect(aoFechar).toHaveBeenCalled();
});
