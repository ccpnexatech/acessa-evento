import { ErroApi } from '../../shared/api/cliente';
import type { Requisitor } from '../../shared/api/cliente';
import { apiOrganizar } from './api';

const EVENTO = { nome: 'Forró', slug: 'forro-2027', inicio: '2027-01-10', fim: '2027-01-10', local: 'Fortaleza', tipo: 'show' as const, termos: ['forró'] };

function rede(responder: (metodo: string, caminho: string, corpo: unknown) => unknown) {
  const chamadas: { metodo: string; caminho: string; corpo?: unknown }[] = [];
  const requisitar = (async (metodo: string, caminho: string, opcoes?: { corpo?: unknown }) => {
    chamadas.push({ metodo, caminho, corpo: opcoes?.corpo });
    const dados = responder(metodo, caminho, opcoes?.corpo);
    if (dados instanceof Error) throw dados;
    return { status: 200, dados, etag: null };
  }) as Requisitor;
  return { api: apiOrganizar(requisitar, () => 'x1y2'), chamadas };
}

describe('apiOrganizar', () => {
  it('lista as organizações, cria organização, evento e completa', async () => {
    const servidor = rede((metodo, caminho) => (caminho === '/organizador/inicio' ? { organizacoes: [{ id: 'o1', nome: 'A', papeis: ['dono'] }] } : metodo === 'POST' && caminho.endsWith('organizacoes') ? { id: 'o2' } : { slug: 'forro-2027' }));
    expect(await servidor.api.organizacoes()).toHaveLength(1);
    expect(await servidor.api.criarOrganizacao('Coletivo')).toBe('o2');
    expect(await servidor.api.criarEvento('o2', EVENTO)).toBe('forro-2027');
    await servidor.api.completar('forro-2027', { recursosOferecidos: ['libras'] });
    await servidor.api.criarVagas('forro-2027', 80);
    expect(servidor.chamadas.map((chamada) => `${chamada.metodo} ${chamada.caminho}`)).toEqual([
      'GET /organizador/inicio', 'POST /organizador/organizacoes', 'POST /organizador/organizacoes/o2/eventos', 'PATCH /organizador/eventos/forro-2027',
      'POST /organizador/eventos/forro-2027/tipos-ingresso',
    ]);
    expect(servidor.chamadas[2]?.corpo).toEqual(EVENTO);
    expect(servidor.chamadas[4]?.corpo).toEqual({ nome: 'Entrada', precoCentavos: 0, vagas: 80 });
  });

  it('endereço repetido tenta de novo uma vez com outro final', async () => {
    let vez = 0;
    const servidor = rede((_metodo, _caminho, corpo) => (vez++ === 0 ? new ErroApi(409, 'conflito', 'Já existe.') : { slug: (corpo as { slug: string }).slug }));
    expect(await servidor.api.criarEvento('o1', EVENTO)).toBe('forro-2027-x1y2');
  });

  it('lê a foto de um evento criado e troca ou tira (ADR 0048)', async () => {
    const servidor = rede((metodo) => (metodo === 'GET' ? { evento: { nome: 'Forró', papeis: ['conteudo', 'admin'], capaUrl: 'https://x.org/a.jpg', capaDescricao: 'Palco' } } : undefined));
    expect(await servidor.api.capa('forro-2027')).toEqual({ nome: 'Forró', capaUrl: 'https://x.org/a.jpg', capaDescricao: 'Palco', podeTrocar: true });
    await servidor.api.trocarCapa('forro-2027', { capaUrl: 'https://x.org/b.jpg', capaDescricao: 'Público dançando' });
    await servidor.api.trocarCapa('forro-2027', null);
    expect(servidor.chamadas.slice(1).map((chamada) => chamada.corpo)).toEqual([{ capaUrl: 'https://x.org/b.jpg', capaDescricao: 'Público dançando' }, { capaUrl: null, capaDescricao: null }]);
    const semCampos = rede(() => ({ evento: { nome: 'Forró', papeis: ['conteudo'] } }));
    expect(await semCampos.api.capa('forro-2027')).toEqual({ nome: 'Forró', capaUrl: null, capaDescricao: null, podeTrocar: false });
  });

  it('outros erros sobem como vieram', async () => {
    const servidor = rede(() => new ErroApi(422, 'invalido', 'Nome curto.'));
    await expect(servidor.api.criarEvento('o1', EVENTO)).rejects.toThrow('Nome curto.');
  });
});
