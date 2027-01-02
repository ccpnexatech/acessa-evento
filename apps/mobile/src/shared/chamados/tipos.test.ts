import { emQueLugar } from './tipos';

it.each([['Sala 2', 'na Sala 2'], ['Entrada principal', 'na Entrada principal'], ['Portão B', 'no Portão B'], ['Auditório', 'no Auditório'], ['Perto da fonte', 'onde você está'], ['Outro lugar', 'onde você está']])('%s vira "%s"', (lugar, frase) => {
  expect(emQueLugar(lugar)).toBe(frase);
});
