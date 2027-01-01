/** O ingresso e a capa com arte (ADR 0056): legíveis, com nome para o leitor de tela e lista fechada. */
import type { ReactElement } from 'react';
import { render, screen } from '@testing-library/react-native';
import { arteDoEvento, ARTES, NOMES_DAS_ARTES } from '../../artes/artes.ts';
import { contraste } from '../../cor/contraste.ts';
import { ProvedorKit } from '../../tema/ProvedorKit.tsx';
import { Bilhete } from './Bilhete.tsx';
import { PaginaComArte } from './PaginaComArte.tsx';

const dados = { nome: 'Sarau', onde: 'Praça', canhoto: '19h', detalhe: 'hoje' } as const;

const cofre = { ler: async () => null, gravar: async () => undefined, apagar: async () => undefined };
const noKit = (peca: ReactElement) => render(<ProvedorKit cofre={cofre}>{peca}</ProvedorKit>);

describe('artes do ingresso', () => {
  it.each(NOMES_DAS_ARTES)('%s tem texto legível no fundo e no canhoto', (nome) => {
    const arte = ARTES[nome];
    expect(contraste(arte.texto, arte.fundo)).toBeGreaterThanOrEqual(4.5);
    expect(contraste(arte.sobreCanhoto, arte.canhoto)).toBeGreaterThanOrEqual(4.5);
  });

  it('nome desconhecido ou vazio usa a arte do tipo do evento', () => {
    expect(arteDoEvento('libras', 'feira')).toBe('libras');
    expect(arteDoEvento('toString', 'feira')).toBe('feira');
    expect(arteDoEvento(null, 'nada')).toBe('arcos');
  });
});

describe('Bilhete', () => {
  it('é uma imagem com a frase inteira; sem frase, é enfeite', async () => {
    const { rerender } = await noKit(<Bilhete {...dados} arte="cordel" descricao="Sarau, hoje às 19h, Praça" recortado />);
    expect(screen.getByRole('image', { name: 'Sarau, hoje às 19h, Praça' })).toBeTruthy();
    await rerender(<ProvedorKit cofre={cofre}><Bilhete {...dados} /></ProvedorKit>);
    expect(screen.queryByRole('image')).toBeNull();
  });
});

describe('PaginaComArte', () => {
  it('o nome do evento é o título da tela', async () => {
    await noKit(<PaginaComArte nome="Sarau" tipo="cultura" voltar={jest.fn()}>{null}</PaginaComArte>);
    expect(screen.getByRole('header', { name: 'Sarau' })).toBeTruthy();
  });
});
