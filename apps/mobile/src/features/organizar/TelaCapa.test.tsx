/** Foto da capa de um evento já criado (features/07, ADR 0048). */
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import { TelaCapa } from './TelaCapa';
import type { CapaDoEvento } from './modelo';

const COM_FOTO: CapaDoEvento = { nome: 'Forró', capaUrl: 'https://exemplo.org/a.jpg', capaDescricao: 'Palco com bandeirolas', podeTrocar: true };

function api(evento: CapaDoEvento = COM_FOTO) {
  let atual = evento;
  return {
    capa: jest.fn(async () => atual),
    trocarCapa: jest.fn(async (_slug: string, capa: { capaUrl: string; capaDescricao: string } | null) => {
      atual = { ...atual, capaUrl: capa?.capaUrl ?? null, capaDescricao: capa?.capaDescricao ?? null };
    }),
  };
}

const montar = (servico: ReturnType<typeof api>) => render(<ProvedorKit><TelaCapa slug="forro-2027" api={servico} onVoltar={jest.fn()} /></ProvedorKit>);

it('mostra a foto atual e salva a nova depois de conferir', async () => {
  const servico = api();
  await montar(servico);
  expect(await screen.findByRole('image', { name: 'Palco com bandeirolas' })).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('O que a foto mostra'), 'Pé');
  await fireEvent.press(screen.getByRole('button', { name: 'Salvar a foto' }));
  expect(await screen.findByText(/Diga o que a foto mostra/)).toBeTruthy();
  expect(servico.trocarCapa).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByLabelText('O que a foto mostra'), 'Público dançando forró');
  await fireEvent.press(screen.getByRole('button', { name: 'Salvar a foto' }));
  expect(await screen.findByText('Foto salva. Ela já aparece no cartão e na página do evento.')).toBeTruthy();
  expect(servico.trocarCapa).toHaveBeenCalledWith('forro-2027', { capaUrl: 'https://exemplo.org/a.jpg', capaDescricao: 'Público dançando forró' });
});

it('"Tirar a foto" grava sem foto e o botão some', async () => {
  const servico = api();
  await montar(servico);
  await fireEvent.press(await screen.findByRole('button', { name: 'Tirar a foto' }));
  expect(servico.trocarCapa).toHaveBeenCalledWith('forro-2027', null);
  expect(await screen.findByText('Foto tirada. O evento volta a mostrar a gravura de bandeirolas.')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Tirar a foto' })).toBeNull();
});

it('quem não administra o evento vê o porquê, sem formulário', async () => {
  await montar(api({ ...COM_FOTO, podeTrocar: false }));
  expect(await screen.findByText('Só a administração do evento troca a foto.')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Salvar a foto' })).toBeNull();
});

it('erro ao salvar aparece e mantém o que a pessoa digitou', async () => {
  const servico = api({ ...COM_FOTO, capaUrl: null, capaDescricao: null });
  servico.trocarCapa.mockRejectedValueOnce(new Error('Sem internet.'));
  await montar(servico);
  await fireEvent.changeText(await screen.findByLabelText('Endereço da foto'), 'https://exemplo.org/b.jpg');
  await fireEvent.changeText(screen.getByLabelText('O que a foto mostra'), 'Auditório cheio');
  await fireEvent.press(screen.getByRole('button', { name: 'Salvar a foto' }));
  expect(await screen.findByText('Sem internet.')).toBeTruthy();
  expect(screen.getByLabelText('Endereço da foto').props.value).toBe('https://exemplo.org/b.jpg');
});
