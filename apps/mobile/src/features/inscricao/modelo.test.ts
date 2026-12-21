import { capaDoEvento, situacao } from './modelo';

describe('modelo da inscrição', () => {
  it('a capa só aparece com descrição', () => {
    expect(capaDoEvento({ capaUrl: 'https://exemplo.com/capa.jpg', capaDescricao: 'Palco com bandeirolas' })).toEqual({ uri: 'https://exemplo.com/capa.jpg', descricao: 'Palco com bandeirolas' });
    expect(capaDoEvento({ capaUrl: 'https://exemplo.com/capa.jpg', capaDescricao: null })).toBeNull();
  });

  it('diz se o evento já passou, está acontecendo ou ainda vem', () => {
    const evento = { inicio: '2026-07-01', fim: '2026-07-03' };
    expect(situacao(evento, '2026-06-30')).toBe('futuro');
    expect(situacao(evento, '2026-07-02')).toBe('agora');
    expect(situacao(evento, '2026-07-04')).toBe('encerrado');
  });
});
