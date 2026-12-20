import { HOJE } from './fixtures';
import { linhasDoPonto, linhasDosNumeros, movimentoDoPonto, tituloDasEntradas } from './hoje';
import type { PontoHoje } from './modelo';

const [portao1, , portaVip, totem] = HOJE.pontos as [PontoHoje, PontoHoje, PontoHoje, PontoHoje];

describe('chegou o dia', () => {
  it('conta entradas e leituras barradas, sem falar em lotação', () => {
    expect(tituloDasEntradas(HOJE.numeros)).toBe('15 entradas registradas');
    expect(tituloDasEntradas({ ...HOJE.numeros, entradas: 1 })).toBe('1 entrada registrada');
    expect(linhasDosNumeros(HOJE.numeros)).toEqual(['52 credenciais válidas, 40 inscritos.', '2 leituras barradas.', expect.stringMatching(/não quem está no local/)]);
  });

  it('o movimento de cada ponto, só com o que aconteceu nele', () => {
    expect(movimentoDoPonto(portao1)).toBe('12 entradas, 2 barradas.');
    expect(movimentoDoPonto(portaVip)).toBe('1 entrada, 1 saída.');
    expect(movimentoDoPonto(totem)).toBe('Ponto desligado.');
  });

  it('ponto sem zona é a entrada do evento', () => {
    expect(linhasDoPonto(portao1)[0]).toBe('Entrada do evento');
    expect(linhasDoPonto(portaVip)[0]).toBe('Sala VIP');
  });
});
