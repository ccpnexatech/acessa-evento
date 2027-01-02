import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import { cofreEmMemoria } from '../../shared/armazenamento/cofre';
import { ProvedorIngressos } from './ProvedorIngressos';
import { TelaIngressos } from './TelaIngressos';
import { INGRESSO, apiFalsa, semRede } from './fixtures';
import { screen as tela } from '@testing-library/react-native';

async function montar(api = apiFalsa().api, cofre = cofreEmMemoria(), onVerEventos = jest.fn(), aumentarBrilho?: () => () => void, evento?: string) {
  await render(
    <ProvedorKit>
      <ProvedorIngressos api={api} cofre={cofre}><TelaIngressos hoje="2026-07-01" {...(evento ? { evento } : {})} onVerEventos={onVerEventos} {...(aumentarBrilho ? { aumentarBrilho } : {})} /></ProvedorIngressos>
    </ProvedorKit>,
  );
  return { cofre, onVerEventos };
}

const BILHETE = /^Usar ingresso: COCAL 2026/;

describe('TelaIngressos', () => {
  it('mostra o ingresso e guarda no aparelho', async () => {
    const { cofre } = await montar();
    expect(await screen.findByRole('header', { name: 'Hoje' })).toBeTruthy();
    expect(screen.getByRole('button', { name: BILHETE })).toBeTruthy();
    expect(JSON.parse((await cofre.ler('ingressos')) ?? '[]')).toEqual([INGRESSO]);
  });

  it('tocar mostra QR, nome e "Funciona sem internet", com o brilho no máximo enquanto aberto', async () => {
    const restaurar = jest.fn();
    const aumentar = jest.fn(() => restaurar);
    await montar(apiFalsa().api, cofreEmMemoria(), jest.fn(), aumentar);
    await fireEvent.press(await tela.findByRole('button', { name: BILHETE }));
    expect(await tela.findByRole('image', { name: /QR do ingresso de Caio Ponte/ })).toBeTruthy();
    expect(tela.getByText('Caio Ponte')).toBeTruthy();
    expect(tela.getByText('Funciona sem internet')).toBeTruthy();
    expect(aumentar).toHaveBeenCalledTimes(1);
    await tela.unmount();
    expect(restaurar).toHaveBeenCalled();
  });

  it('mostra "Você entrou" com hora e portão', async () => {
    const api = apiFalsa(undefined, { ingressos: jest.fn(async () => [{ ...INGRESSO, checkin: { em: '2026-07-01T11:12:00.000Z', portao: 'Portão 1' } }]) }).api;
    await montar(api, cofreEmMemoria(), jest.fn(), undefined, 'cocal-2026');
    expect(await tela.findByText('Você entrou às 08:12 · Portão 1')).toBeTruthy();
  });

  it('sem internet, abre o ingresso salvo e avisa', async () => {
    const cofre = cofreEmMemoria();
    await cofre.gravar('ingressos', JSON.stringify([INGRESSO]));
    await montar(apiFalsa(undefined, { ingressos: jest.fn(async () => Promise.reject(semRede())) }).api, cofre);
    expect(await screen.findByText('Sem internet. Seu ingresso continua valendo.')).toBeTruthy();
    expect(screen.getByRole('button', { name: BILHETE })).toBeTruthy();
  });

  it('separa hoje, depois e já foi; cada bilhete abre o próprio código e fecha', async () => {
    const com = (slug: string, nome: string, inicio: string) => ({ ...INGRESSO, id: slug, nome, evento: { ...INGRESSO.evento, slug, nome, inicio, fim: inicio } });
    await montar(apiFalsa(undefined, { ingressos: jest.fn(async () => [com('sarau', 'Sarau', '2026-08-01'), INGRESSO, com('luau', 'Luau', '2026-01-05')]) }).api);
    await screen.findByRole('header', { name: 'Hoje' });
    expect(screen.getByRole('header', { name: 'Depois' })).toBeTruthy();
    expect(screen.getByRole('header', { name: 'Já foi' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: /Sarau/ }));
    expect(await screen.findByRole('image', { name: /QR do ingresso de Sarau/ })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Fechar o ingresso' }));
    // O ingresso vira de volta antes de a lista reaparecer.
    expect(await screen.findByRole('button', { name: BILHETE }, { timeout: 2000 })).toBeTruthy();
  });

  it('evento cancelado diz isso em vez de mostrar o código', async () => {
    const cancelado = { ...INGRESSO, evento: { ...INGRESSO.evento, situacao: 'cancelado' as const } };
    await montar(apiFalsa(undefined, { ingressos: jest.fn(async () => [cancelado]) }).api, cofreEmMemoria(), jest.fn(), undefined, 'cocal-2026');
    expect(await screen.findByRole('header', { name: 'COCAL 2026 foi cancelado' })).toBeTruthy();
    expect(screen.queryByRole('image', { name: /QR/ })).toBeNull();
  });

  it('sem ingresso, leva aos eventos', async () => {
    const { onVerEventos } = await montar(apiFalsa(undefined, { ingressos: jest.fn(async () => []) }).api);
    await fireEvent.press(await screen.findByRole('button', { name: 'Ver eventos' }));
    expect(onVerEventos).toHaveBeenCalled();
  });
});
