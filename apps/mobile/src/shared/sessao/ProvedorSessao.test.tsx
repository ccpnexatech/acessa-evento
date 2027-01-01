import { Text } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ErroApi } from '../api/cliente';
import type { Requisitor } from '../api/cliente';
import { cofreEmMemoria } from '../armazenamento/cofre';
import { sessaoEmMemoria } from './armazenamento';
import type { ApiAcesso, Conta } from './api';
import { pendentesDaEquipe, registrarLeitor } from './dadosDaEquipe';
import { ProvedorSessao, useSessao } from './ProvedorSessao';

const conta: Conta = { id: 'p1', email: 'ana@exemplo.com.br', nomeCracha: 'Ana', primeiroAcessoPendente: false, versaoTermos: 'v' };
const requisitar = (async () => ({ status: 200, dados: undefined, etag: null })) as Requisitor;

function api(obterConta: () => Promise<Conta>): ApiAcesso {
  return { pedirCodigo: jest.fn(), entrar: jest.fn(), obterConta: jest.fn(obterConta), concluirPrimeiroAcesso: jest.fn(), sair: jest.fn(async () => undefined), excluirConta: jest.fn(async () => undefined) } as unknown as ApiAcesso;
}

function Espiao() {
  const { estado, sair, excluirConta } = useSessao();
  return (
    <>
      <Text onPress={() => void sair()}>{estado.tipo === 'logado' ? `logado ${estado.conta.nomeCracha}` : estado.tipo}</Text>
      <Text onPress={() => void excluirConta().catch(() => undefined)}>excluir</Text>
    </>
  );
}

async function montar(apiAcesso: ApiAcesso, token: string | null, cofre = cofreEmMemoria()) {
  const sessao = sessaoEmMemoria(token);
  await render(<ProvedorSessao api={apiAcesso} requisitar={requisitar} sessao={sessao} cofre={cofre}><Espiao /></ProvedorSessao>);
  return { sessao, cofre };
}

describe('ProvedorSessao', () => {
  it('sem token, fica anônimo', async () => {
    await montar(api(async () => conta), null);
    expect(await screen.findByText('anonimo')).toBeTruthy();
  });

  it('se o Keychain falhar ao ler, fica anônimo em vez de travar carregando', async () => {
    const sessao = { ...sessaoEmMemoria('tok'), ler: () => Promise.reject(new Error('errSecMissingEntitlement')) };
    await render(<ProvedorSessao api={api(async () => conta)} requisitar={requisitar} sessao={sessao} cofre={cofreEmMemoria()}><Espiao /></ProvedorSessao>);
    expect(await screen.findByText('anonimo')).toBeTruthy();
  });

  it('token válido entra e guarda a conta', async () => {
    const { cofre } = await montar(api(async () => conta), 'tok');
    expect(await screen.findByText('logado Ana')).toBeTruthy();
    expect(cofre.conteudo.has('conta')).toBe(true);
  });

  it('token recusado apaga a sessão', async () => {
    const { sessao } = await montar(api(async () => { throw new ErroApi(401, 'nao_autenticado', 'x'); }), 'tok');
    expect(await screen.findByText('anonimo')).toBeTruthy();
    expect(sessao.atual()).toBeNull();
  });

  it.each([0, 429, 500, 503])('com falha que passa sozinha (%s), entra com a conta salva', async (status) => {
    const cofre = cofreEmMemoria();
    await cofre.gravar('conta', JSON.stringify(conta));
    const { sessao } = await montar(api(async () => { throw new ErroApi(status, 'falhou', 'x'); }), 'tok', cofre);
    expect(await screen.findByText('logado Ana')).toBeTruthy();
    expect(sessao.atual()).toBe('tok');
  });

  it('sair limpa sessão, conta e favoritos', async () => {
    const cofre = cofreEmMemoria();
    await cofre.gravar('favoritos-cocal-2026', '{}');
    const { sessao } = await montar(api(async () => conta), 'tok', cofre);
    await fireEvent.press(await screen.findByText('logado Ana'));
    expect(await screen.findByText('anonimo')).toBeTruthy();
    expect(sessao.atual()).toBeNull();
    expect(cofre.conteudo.size).toBe(0);
  });

  it('sair apaga também as listas do leitor por ponto de qualquer evento (F1)', async () => {
    const cofre = cofreEmMemoria();
    await registrarLeitor(cofre, 'jornada-ct');
    await cofre.gravar('acessos-jornada-ct-pacote', '{"credenciais":[{"nome":"Ana"}]}');
    await cofre.gravar('acessos-jornada-ct-fila', '{"pendentes":[{}],"feitas":[]}');
    await cofre.gravar('credenciamento-cocal-2026-fila', '{"pendentes":[{},{}],"feitos":[]}');
    expect(await pendentesDaEquipe(cofre)).toBe(3);
    await montar(api(async () => conta), 'tok', cofre);
    await fireEvent.press(await screen.findByText('logado Ana'));
    expect(await screen.findByText('anonimo')).toBeTruthy();
    expect([...cofre.conteudo.keys()]).toEqual([]);
    expect(await pendentesDaEquipe(cofre)).toBe(0);
  });
});

describe('excluir a conta (F3)', () => {
  it('exclui no servidor e apaga tudo do aparelho', async () => {
    const cofre = cofreEmMemoria();
    await cofre.gravar('ingressos', '[]');
    const apiAcesso = api(async () => conta);
    const { sessao } = await montar(apiAcesso, 'tok', cofre);
    await screen.findByText('logado Ana');
    await fireEvent.press(screen.getByText('excluir'));
    expect(await screen.findByText('anonimo')).toBeTruthy();
    expect(apiAcesso.excluirConta).toHaveBeenCalled();
    expect(apiAcesso.sair).not.toHaveBeenCalled();
    expect(sessao.atual()).toBeNull();
    expect(cofre.conteudo.size).toBe(0);
  });

  it('se o servidor recusar, nada sai do aparelho', async () => {
    const cofre = cofreEmMemoria();
    const semRede = { ...api(async () => conta), excluirConta: jest.fn(async () => { throw new ErroApi(0, 'sem_rede', 'Sem internet.'); }) };
    const { sessao } = await montar(semRede, 'tok', cofre);
    await screen.findByText('logado Ana');
    await fireEvent.press(screen.getByText('excluir'));
    expect(await screen.findByText('logado Ana')).toBeTruthy();
    expect(sessao.atual()).toBe('tok');
  });
});

describe('destino depois de entrar', () => {
  it('guarda uma vez e entrega uma vez', async () => {
    const valores: ReturnType<typeof useSessao>[] = [];
    function Pega() {
      valores.push(useSessao());
      return null;
    }
    await render(<ProvedorSessao api={api(async () => conta)} requisitar={requisitar} sessao={sessaoEmMemoria(null)} cofre={cofreEmMemoria()}><Pega /></ProvedorSessao>);
    const ultima = valores.at(-1);
    ultima?.lembrarDestino('/inscricao/cocal-2026');
    expect(ultima?.consumirDestino()).toBe('/inscricao/cocal-2026');
    expect(ultima?.consumirDestino()).toBeNull();
  });
});
