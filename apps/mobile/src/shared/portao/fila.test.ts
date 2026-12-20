import { filaPendente, textoDaFila } from './fila';

describe('fila do portão', () => {
  it('diz se está tudo enviado, se há fila e se falta internet', () => {
    expect(textoDaFila(0, 'online')).toBe('Tudo enviado.');
    expect(textoDaFila(0, 'offline')).toBe('Sem internet. Nada na fila.');
    expect(textoDaFila(3, 'online')).toBe('3 na fila. Enviando…');
    expect(textoDaFila(3, 'offline')).toBe('3 na fila. Enviamos quando a internet voltar.');
  });

  it('fica pendente com fila ou sem internet', () => {
    expect(filaPendente(0, 'online')).toBe(false);
    expect(filaPendente(0, 'offline')).toBe(true);
    expect(filaPendente(2, 'sincronizando')).toBe(true);
  });
});
