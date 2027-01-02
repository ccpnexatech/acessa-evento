import { depoisDeSalvar, salvarEmOrdem } from './salvando';

it('a lista de salvos espera o que ainda está sendo salvo, na ordem em que a pessoa tocou', async () => {
  const feito: string[] = [];
  let chegar: () => void = () => undefined;
  const primeiro = salvarEmOrdem(() => new Promise((pronto) => { chegar = () => { feito.push('salvou'); pronto(); }; }));
  const segundo = salvarEmOrdem(async () => { feito.push('tirou'); });
  const lista = depoisDeSalvar(async () => { feito.push('listou'); return ['feira']; });
  await Promise.resolve();
  expect(feito).toEqual([]);
  chegar();
  await Promise.all([primeiro, segundo]);
  expect(await lista).toEqual(['feira']);
  expect(feito).toEqual(['salvou', 'tirou', 'listou']);
});

it('uma falha ao salvar aparece para quem tocou e não trava a lista', async () => {
  await expect(salvarEmOrdem(() => Promise.reject(new Error('sem internet')))).rejects.toThrow('sem internet');
  expect(await depoisDeSalvar(async () => 'lista')).toBe('lista');
});
