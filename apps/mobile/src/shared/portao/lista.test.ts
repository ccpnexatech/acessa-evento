import { listaBaixada } from './lista';

it('diz quantas pessoas a lista tem e a hora em que foi baixada', () => {
  expect(listaBaixada(1, 'participante', 'participantes', '2027-03-01T12:05:00Z')).toMatch(/^Lista com 1 participante, baixada às \d{2}:\d{2}\.$/);
  expect(listaBaixada(3, 'credencial', 'credenciais', '2027-03-01T12:05:00Z')).toMatch(/^Lista com 3 credenciais,/);
});
