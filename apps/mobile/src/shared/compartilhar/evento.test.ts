import { Share } from 'react-native';
import { compartilharEvento, linkDoEvento, mensagemDoEvento } from './evento';

const EVENTO = { slug: 'festa junina', nome: 'Festa Junina', inicio: '2026-06-20', fim: '2026-06-21', local: 'Praça do Ferreira' };

test('o link aponta para a página pública da API', () => {
  expect(linkDoEvento('cocal-2026', 'https://api.exemplo')).toBe('https://api.exemplo/e/cocal-2026');
  expect(linkDoEvento('festa junina', 'https://api.exemplo')).toBe('https://api.exemplo/e/festa%20junina');
});

test('a mensagem tem nome, quando, onde e o link', () => {
  expect(mensagemDoEvento(EVENTO, 'https://api.exemplo')).toBe('Festa Junina\n20 a 21 de junho de 2026, Praça do Ferreira\nhttps://api.exemplo/e/festa%20junina');
});

test('abre o menu de compartilhar do sistema', async () => {
  const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: Share.dismissedAction, activityType: undefined });
  await compartilharEvento(EVENTO);
  expect(share).toHaveBeenCalledWith({ title: 'Festa Junina', message: expect.stringContaining('/e/festa%20junina') });
});
