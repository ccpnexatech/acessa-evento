import { ErroApi } from '../../shared/api/cliente';
import { anuncioDoPasso, mensagemSemAssistente, posicaoDaPergunta } from './conversa';
import type { Grafo } from './modelo';

const GRAFO: Grafo = {
  inicio: 'inicio',
  nos: {
    inicio: { tipo: 'pergunta', texto: 'Sobre o que é a dúvida?', opcoes: [{ rotulo: 'Acesso', destino: 'r1' }] },
    r1: { tipo: 'resposta', titulo: 'Rampa', texto: 'Fica no portão 1.', revisadaEm: '2026-06-01' },
  },
};

describe('conversa do assistente', () => {
  it('anuncia a posição antes da pergunta', () => {
    expect(posicaoDaPergunta(GRAFO, [{ id: 'inicio' }])).toBe('Pergunta 1 de 1');
    expect(anuncioDoPasso(GRAFO, [{ id: 'inicio' }], false)).toBe('Pergunta 1 de 1. Sobre o que é a dúvida?');
  });

  it('anuncia a resposta só antes de avaliar', () => {
    const caminho = [{ id: 'inicio', escolha: 0 }, { id: 'r1' }];
    expect(anuncioDoPasso(GRAFO, caminho, false)).toBe('Rampa. Fica no portão 1.');
    expect(anuncioDoPasso(GRAFO, caminho, true)).toBeNull();
  });

  it('sem internet na primeira vez, explica que precisa baixar uma vez', () => {
    expect(mensagemSemAssistente(new ErroApi(0, 'sem_rede', 'x'))).toMatch(/internet uma vez/);
    expect(mensagemSemAssistente(new Error('caiu'))).toBe('caiu');
  });
});
