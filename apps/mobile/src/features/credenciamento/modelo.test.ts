import { avaliarLeitura } from './leitura';
import { buscarPorNome, entradasDoEvento } from './entradas';
import { verificadorNoble } from '../../shared/portao/verificador';
import { AGORA, ANA, CAIO, NOVO, PACOTE, token } from './fixtures';
import { quando } from '../../shared/formato';

const verificador = verificadorNoble(PACOTE.chaves);

describe('avaliarLeitura', () => {
  it('ingresso autêntico que não entrou: pode entrar, com nome e recursos', () => {
    expect(avaliarLeitura(token(CAIO), PACOTE, verificador, [], AGORA)).toEqual({ tipo: 'valido', ingressoId: CAIO, participante: PACOTE.participantes[0] });
  });

  it('já entrou pela lista do servidor ou por este aparelho', () => {
    expect(avaliarLeitura(token(ANA), PACOTE, verificador, [], AGORA)).toMatchObject({ tipo: 'repetido', anterior: { portao: 'Portão 2' } });
    const local = [{ id: 'x', ingressoId: CAIO, portao: 'Portão 1', metodo: 'qr' as const, feitoEm: '2026-07-01T11:30:00.000Z' }];
    expect(avaliarLeitura(token(CAIO), PACOTE, verificador, local, AGORA)).toMatchObject({ tipo: 'repetido', anterior: { em: '2026-07-01T11:30:00.000Z' } });
  });

  it('inscrição depois do download da lista: autêntico, sem nome', () => {
    expect(avaliarLeitura(token(NOVO), PACOTE, verificador, [], AGORA)).toEqual({ tipo: 'valido', ingressoId: NOVO, participante: null });
  });

  it('assinatura falsa, outro evento, vencido e lixo', () => {
    expect(avaliarLeitura(token(CAIO, { privada: new Uint8Array(32).fill(9) }), PACOTE, verificador, [], AGORA)).toEqual({ tipo: 'invalido', motivo: 'assinatura' });
    expect(avaliarLeitura(token(CAIO, { evento: 'outro' }), PACOTE, verificador, [], AGORA)).toEqual({ tipo: 'invalido', motivo: 'outro_evento' });
    expect(avaliarLeitura(token(CAIO, { validade: AGORA / 1000 - 1 }), PACOTE, verificador, [], AGORA)).toEqual({ tipo: 'invalido', motivo: 'vencido' });
    expect(avaliarLeitura('https://site.com', PACOTE, verificador, [], AGORA)).toEqual({ tipo: 'invalido', motivo: 'formato' });
  });
});

describe('apoio', () => {
  it('busca por nome sem acento e com pelo menos 2 letras', () => {
    expect(buscarPorNome(PACOTE, 'caio').map((participante) => participante.nome)).toEqual(['Caio Ponte']);
    expect(buscarPorNome(PACOTE, 'LÍMA').map((participante) => participante.nome)).toEqual(['Ana Lima']);
    expect(buscarPorNome(PACOTE, 'a')).toEqual([]);
  });

  it('na busca, quem ainda não entrou vem primeiro', () => {
    const pacote = { ...PACOTE, participantes: PACOTE.participantes.map((participante) => ({ ...participante, nome: `Silva ${participante.nome}` })) };
    const primeiro = buscarPorNome(pacote, 'silva')[0]?.ingressoId;
    const achados = buscarPorNome(pacote, 'silva', (ingressoId) => ingressoId === primeiro);
    expect(achados.length).toBeGreaterThan(1);
    expect(achados.at(-1)?.ingressoId).toBe(primeiro);
  });

  it('diz "hoje às" ou a data', () => {
    expect(quando('2026-07-01T11:12:00.000Z', AGORA)).toBe('hoje às 08:12');
    expect(quando('2026-06-30T11:12:00.000Z', AGORA)).toBe('em 30 de jun às 08:12');
  });
});

describe('entradas do evento', () => {
  it('conta quem entrou e lista as últimas, da mais nova para a mais antiga', () => {
    const entradas: Record<string, { em: string; portao: string }> = {
      [ANA]: { em: '2026-07-01T11:00:00Z', portao: 'Portão A' },
      [CAIO]: { em: '2026-07-01T11:30:00Z', portao: 'Portão B' },
    };
    const resultado = entradasDoEvento(PACOTE.participantes, (id) => entradas[id] ?? null);
    expect(resultado.total).toBe(2);
    expect(resultado.ultimas.map((entrada) => entrada.portao)).toEqual(['Portão B', 'Portão A']);
  });

  it('respeita o limite da lista', () => {
    const resultado = entradasDoEvento(PACOTE.participantes, () => ({ em: '2026-07-01T11:00:00Z', portao: 'A' }), 1);
    expect(resultado.ultimas).toHaveLength(1);
    expect(resultado.total).toBe(PACOTE.participantes.length);
  });
});
