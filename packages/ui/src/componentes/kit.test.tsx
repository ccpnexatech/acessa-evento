import type { ReactNode } from 'react';
import { act } from 'react';
import { Keyboard, Platform, StyleSheet } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { fireEvent, render, screen, within } from '@testing-library/react-native';
import type { Tema } from '@acessa-evento/tokens';
import { gerarCartela } from '../cor/gerar.ts';
import { useTema } from '../tema/contexto.ts';
import { ProvedorKit } from '../tema/ProvedorKit.tsx';
import type { Adaptadores } from '../adaptadores.ts';
import { Botao } from './acoes/Botao.tsx';
import { FolhaQueSobe } from './estrutura/FolhaQueSobe.tsx';
import { Tela } from './estrutura/Tela.tsx';
import { PaginaComFolha } from './entrada/PaginaComFolha.tsx';
import { Duas } from './estrutura/Duas.tsx';
import { NavegacaoFlutuante } from './estrutura/NavegacaoFlutuante.tsx';
import { AbasEmPilula } from './estrutura/AbasEmPilula.tsx';
import { EntradaNaLista } from './estrutura/EntradaNaLista.tsx';
import { Esqueleto } from './feedback/Esqueleto.tsx';
import * as faixa from '../tema/faixa.ts';
import { Avatar, iniciais } from './pessoas/Avatar.tsx';
import { tintaDoNome } from './pessoas/tinta.ts';
import { ConfirmacaoDestrutiva } from './feedback/ConfirmacaoDestrutiva.tsx';
import { EstadoTela } from './feedback/EstadoTela.tsx';
import { Selo } from './feedback/Selo.tsx';
import { EscolhaDaLetra } from './formulario/EscolhaDaLetra.tsx';
import { CaixaMarcar } from './formulario/CaixaMarcar.tsx';
import { OpcaoRadio } from './formulario/OpcaoRadio.tsx';
import { Texto } from './base/Texto.tsx';
import { Icone, icones } from './base/Icone.tsx';
import { faixaDaLargura } from '../tema/faixa.ts';

const com = (ui: ReactNode, tema: Tema = 'light', extra: { chave?: string; adaptadores?: Adaptadores } = {}) =>
  render(<ProvedorKit temaForcado={tema} {...extra}>{ui}</ProvedorKit>);

const estilo = (el: { props: { style?: unknown } }) => StyleSheet.flatten(el.props.style as never) as Record<string, unknown>;

describe('Botao', () => {
  it('o nome dito é o escrito, e "ocupado" só existe enquanto carrega (AC1)', async () => {
    const { rerender } = await com(<Botao rotulo="Entrar" rotuloCarregando="Entrando" carregando onPress={jest.fn()} />);
    const carregando = screen.getByRole('button', { name: 'Entrando' });
    expect(carregando.props.accessibilityState).toEqual({ disabled: true, busy: true });
    await rerender(<ProvedorKit temaForcado="light"><Botao rotulo="Entrar" rotuloCarregando="Entrando" onPress={jest.fn()} /></ProvedorKit>);
    const pronto = screen.getByRole('button', { name: 'Entrar' });
    expect(pronto.props.accessibilityLabel).toBe('Entrar');
    expect(pronto.props.accessibilityState).toEqual({ disabled: false });
  });

  it('vibra pelo adaptador ao tocar e chama a ação', async () => {
    const vibrar = jest.fn();
    const onPress = jest.fn();
    await com(<Botao rotulo="Confirmar" onPress={onPress} />, 'light', { adaptadores: { vibrar } });
    await fireEvent.press(screen.getByRole('button', { name: 'Confirmar' }));
    expect(onPress).toHaveBeenCalled();
    expect(vibrar).toHaveBeenCalledWith('leve');
  });

  it('quem desliga a vibração não vibra mais, e a escolha fica guardada', async () => {
    const vibrar = jest.fn();
    const guardado = new Map<string, string>();
    const cofre = { ler: async (chave: string) => guardado.get(chave) ?? null, gravar: async (chave: string, valor: string) => void guardado.set(chave, valor) };
    const Desliga = () => {
      const { definirVibracao, vibracaoLigada } = useTema();
      return <Botao rotulo={vibracaoLigada ? 'Desligar' : 'Desligada'} onPress={() => definirVibracao(false)} />;
    };
    await render(<ProvedorKit adaptadores={{ vibrar }} cofre={cofre}><Desliga /></ProvedorKit>);
    await fireEvent.press(screen.getByRole('button', { name: 'Desligar' }));
    expect(vibrar).toHaveBeenCalledTimes(1);
    await fireEvent.press(await screen.findByRole('button', { name: 'Desligada' }));
    expect(vibrar).toHaveBeenCalledTimes(1);
    expect(guardado.get('preferencia-vibracao')).toBe('desligada');
  });

  it('todo ícone do kit tem desenho e fica fora do leitor de tela (ADR 0058)', async () => {
    for (const nome of Object.keys(icones) as (keyof typeof icones)[]) expect(icones[nome].length).toBeGreaterThan(0);
    const { toJSON } = await com(<Icone nome="buscar" />);
    expect(JSON.stringify(toJSON())).toContain('no-hide-descendants');
  });

  it('no alto contraste, botão sem preenchimento ganha borda de 2 pt (AC3)', async () => {
    await com(<Botao variante="secundario" rotulo="Mais tarde" onPress={jest.fn()} />, 'alto-contraste');
    expect(estilo(screen.getByRole('button', { name: 'Mais tarde' }))).toMatchObject({ borderWidth: 2, borderColor: '#000000' });
  });

  it('a cor segue a chave do evento', async () => {
    await com(<Botao rotulo="Ok" onPress={jest.fn()} />, 'light', { chave: 'roxo' });
    expect(estilo(screen.getByRole('button', { name: 'Ok' })).backgroundColor).toBe(gerarCartela('roxo', 'claro').marca);
  });
});

describe('ProvedorKit', () => {
  it('chave fora da paleta cai na padrão', async () => {
    const Mostra = () => <Texto>{useTema().chave}</Texto>;
    await com(<Mostra />, 'light', { chave: '#FF00FF' });
    expect(screen.getByText('tinta')).toBeTruthy();
  });
});

describe('Tela', () => {
  it('Voltar fica na barra do topo, com o nome pedido, e o título é cabeçalho', async () => {
    const voltar = jest.fn();
    await com(<Tela titulo="Detalhe" voltar={voltar} rotuloVoltar="Voltar para a agenda"><Texto>Corpo</Texto></Tela>);
    expect(screen.getByRole('header', { name: 'Detalhe' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Voltar para a agenda' }));
    expect(voltar).toHaveBeenCalled();
  });

  it('tela raiz não mostra Voltar', async () => {
    await com(<Tela titulo="Agenda"><Texto>Corpo</Texto></Tela>);
    expect(screen.queryByTestId('tela-voltar')).toBeNull();
  });

  it('tela raiz abre com o título display; tela com Voltar, com o título de tela', async () => {
    await com(<Tela titulo="Agenda"><Texto>Corpo</Texto></Tela>);
    expect(estilo(screen.getByRole('header', { name: 'Agenda' })).fontSize).toBe(32);
    await com(<Tela titulo="Detalhe" voltar={jest.fn()}><Texto>Corpo</Texto></Tela>);
    expect(estilo(screen.getByRole('header', { name: 'Detalhe' })).fontSize).toBe(30);
  });
});

describe('Tela em dobrável (ADR 0044)', () => {
  /** Estilo da coluna de conteúdo dentro da rolagem. */
  const coluna = () => StyleSheet.flatten(screen.getByTestId('tela-rolagem').props.contentContainerStyle as never) as Record<string, unknown>;

  it('lê a margem lateral (barra da câmera deitada) e limita a coluna de leitura', async () => {
    const margens = { top: 0, bottom: 0, left: 48, right: 0 };
    await com(<SafeAreaInsetsContext.Provider value={margens}><Tela titulo="Explorar"><Texto>Corpo</Texto></Tela></SafeAreaInsetsContext.Provider>);
    expect(coluna()).toMatchObject({ paddingLeft: 72, paddingRight: 24, maxWidth: 560, alignSelf: 'center' });
  });

  it('formulário fica mais estreito, e "cheia" não limita', async () => {
    await com(<Tela titulo="Entrar" largura="formulario"><Texto>Corpo</Texto></Tela>);
    expect(coluna()).toMatchObject({ maxWidth: 480 });
    await com(<Tela titulo="Mapa" largura="cheia"><Texto>Corpo</Texto></Tela>);
    expect(coluna()).not.toHaveProperty('maxWidth');
  });
});

describe('Tela com puxar para atualizar (ADR 0047)', () => {
  it('só liga o gesto quando a tela pede, e chama a recarga', async () => {
    await com(<Tela titulo="Agenda"><Texto>Corpo</Texto></Tela>);
    expect(screen.getByTestId('tela-rolagem').props.refreshControl).toBeUndefined();
    const aoAtualizar = jest.fn();
    await com(<Tela titulo="Agenda" aoAtualizar={aoAtualizar} atualizando><Texto>Corpo</Texto></Tela>);
    const controle = screen.getByTestId('tela-rolagem').props.refreshControl as { props: { refreshing: boolean; onRefresh: () => void } };
    expect(controle.props.refreshing).toBe(true);
    controle.props.onRefresh();
    expect(aoAtualizar).toHaveBeenCalledTimes(1);
  });
});

describe('Duas (ADR 0045)', () => {
  const largura = (width: number) => jest.spyOn(faixa, 'useFaixa').mockReturnValue(faixa.faixaDaLargura(width));
  afterEach(() => jest.restoreAllMocks());

  it('no celular e no dobrável fechado, só a lista', async () => {
    largura(466);
    await com(<Duas lista={<Texto>Lista</Texto>} detalhe={<Texto>Detalhe</Texto>} />);
    expect(screen.getByText('Lista')).toBeTruthy();
    expect(screen.queryByText('Detalhe')).toBeNull();
  });

  it('no dobrável aberto, lista e detalhe em colunas iguais', async () => {
    largura(626);
    await com(<Duas lista={<Texto>Lista</Texto>} detalhe={<Texto>Detalhe</Texto>} />);
    expect(screen.getByText('Detalhe')).toBeTruthy();
    expect(estilo(screen.getByTestId('duas-lista')).flex).toBe(1);
    expect(estilo(screen.getByTestId('duas-detalhe')).flex).toBe(1);
  });
});

describe('letra escolhida no app (ADR 0058)', () => {
  it('aumenta o texto inteiro na hora, e a linha junto', async () => {
    await com(<><EscolhaDaLetra /><Texto testID="corpo">Oi</Texto></>);
    const antes = estilo(screen.getByTestId('corpo'));
    await fireEvent.press(screen.getByRole('radio', { name: 'Muito grande' }));
    const depois = estilo(screen.getByTestId('corpo'));
    expect(screen.getByRole('radio', { name: 'Muito grande', checked: true })).toBeTruthy();
    expect(Number(depois.fontSize)).toBeGreaterThan(Number(antes.fontSize));
    expect(Number(depois.lineHeight) / Number(depois.fontSize)).toBeCloseTo(Number(antes.lineHeight) / Number(antes.fontSize));
  });
});

describe('faixa de largura (ADR 0044)', () => {
  it('decide pela largura da janela, nos pontos de quebra dos tokens', () => {
    expect(faixaDaLargura(360)).toBe('compacta');
    expect(faixaDaLargura(466)).toBe('compacta'); // iPhone Duo fechado
    expect(faixaDaLargura(600)).toBe('media');
    expect(faixaDaLargura(626)).toBe('media'); // iPhone Duo aberto, em pé
    expect(faixaDaLargura(840)).toBe('expandida');
    expect(faixaDaLargura(890)).toBe('expandida'); // iPhone Duo aberto, deitado
  });
});

describe('Avatar', () => {
  it('iniciais ignoram preposições e a tinta é estável', () => {
    expect(iniciais('Maria das Dores Silva')).toBe('MS');
    expect(iniciais('  ana ')).toBe('A');
    expect(iniciais('')).toBe('?');
    expect(tintaDoNome('João Souza')).toBe(tintaDoNome('joão souza'));
  });

  it('foto só com aprovação; sem ela, avatar gerado', async () => {
    const { rerender } = await com(<Avatar nome="Rita Lee" foto="https://exemplo.org/r.jpg" />);
    expect(screen.getByTestId('avatar-gerado', { includeHiddenElements: true })).toBeTruthy();
    await rerender(<ProvedorKit temaForcado="light"><Avatar nome="Rita Lee" foto="https://exemplo.org/r.jpg" fotoAprovada /></ProvedorKit>);
    expect(screen.getByTestId('avatar-foto', { includeHiddenElements: true })).toBeTruthy();
  });
});

describe('ConfirmacaoDestrutiva', () => {
  it('cancelar vem antes e cada botão faz o seu', async () => {
    const onConfirmar = jest.fn();
    const onCancelar = jest.fn();
    await com(<ConfirmacaoDestrutiva visivel titulo="Sair?" mensagem="3 entradas ainda não foram enviadas." rotuloConfirmar="Sair e apagar" onConfirmar={onConfirmar} onCancelar={onCancelar} />);
    const botoes = screen.getAllByRole('button').map((botao) => botao.props.accessibilityLabel as string);
    expect(botoes).toEqual(['Fechar a folha', 'Cancelar', 'Sair e apagar']);
    await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onCancelar).toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Sair e apagar' }));
    expect(onConfirmar).toHaveBeenCalled();
  });
});

describe('peças de escolha e estado', () => {
  it('caixa e opção expõem papel e estado', async () => {
    const onMudar = jest.fn();
    await com(
      <>
        <CaixaMarcar rotulo="Li e aceito" marcado={false} onMudar={onMudar} />
        <OpcaoRadio rotulo="Meia-entrada" valor="R$ 50" marcado={false} desabilitado motivo="Esgotado" onPress={jest.fn()} />
      </>,
    );
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Li e aceito' }));
    expect(onMudar).toHaveBeenCalledWith(true);
    expect(screen.getByRole('radio', { name: 'Meia-entrada, R$ 50, Esgotado' }).props.accessibilityState).toMatchObject({ disabled: true });
  });

  it('estado de tela oferece a saída', async () => {
    const onAcao = jest.fn();
    await com(<EstadoTela tipo="semInternet" titulo="Sem internet" texto="Mostramos o que ficou salvo." rotuloAcao="Tentar de novo" onAcao={onAcao} />, 'dark');
    await fireEvent.press(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(onAcao).toHaveBeenCalled();
  });

  it('selo de tinta usa a cor própria da tinta', async () => {
    await com(<Selo rotulo="Trilha 2" tom={2} />);
    expect(estilo(screen.getByText('Trilha 2')).color).toBe(gerarCartela('tinta', 'claro').tintas[1].texto);
  });
});

describe('NavegacaoFlutuante', () => {
  const itens = (aoTocar: jest.Mock) => [
    { chave: 'agenda', rotulo: 'Agenda', icone: 'agenda' as const, ativo: true, testID: 'aba-agenda', aoTocar },
    { chave: 'ingresso', rotulo: 'Ingresso', icone: 'ingresso' as const, ativo: false, central: true, aoTocar },
    { chave: 'perfil', rotulo: 'Perfil', icone: 'pessoa' as const, ativo: false, aoTocar },
  ];

  it('é uma lista de abas: cada botão tem nome, e só a ativa está selecionada', async () => {
    await com(<NavegacaoFlutuante itens={itens(jest.fn())} />);
    expect(screen.getByTestId('navegacao-flutuante').props).toMatchObject({ accessibilityRole: 'tablist', accessibilityLabel: 'Navegação principal' });
    expect(screen.getByRole('tab', { name: 'Agenda' }).props.accessibilityState).toEqual({ selected: true });
    expect(screen.getByRole('tab', { name: 'Perfil' }).props.accessibilityState).toEqual({ selected: false });
  });

  it('só os ícones aparecem; o nome e a aba aberta vão para o leitor', async () => {
    await com(<NavegacaoFlutuante itens={itens(jest.fn())} />);
    expect(screen.getByRole('tab', { name: 'Agenda', selected: true })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Perfil', selected: false })).toBeTruthy();
    expect(screen.queryByText('Agenda')).toBeNull();
  });

  it('tocar vibra de leve e troca de aba', async () => {
    const vibrar = jest.fn();
    const aoTocar = jest.fn();
    await com(<NavegacaoFlutuante itens={itens(aoTocar)} />, 'light', { adaptadores: { vibrar } });
    await fireEvent.press(screen.getByRole('tab', { name: 'Ingresso' }));
    expect(aoTocar).toHaveBeenCalledTimes(1);
    expect(vibrar).toHaveBeenCalledWith('selecao');
  });
});

describe('listas', () => {
  it('abas em pílula: papel de aba, só a escolhida selecionada, tocar escolhe', async () => {
    const aoEscolher = jest.fn();
    const opcoes = [{ valor: 'a', rotulo: 'Cocal 2026' }, { valor: 'b', rotulo: 'Feira do Livro' }];
    await com(<AbasEmPilula rotulo="Seus eventos" opcoes={opcoes} escolhida="a" aoEscolher={aoEscolher} />);
    expect(screen.getByRole('tab', { name: 'Cocal 2026' }).props.accessibilityState).toEqual({ selected: true });
    await fireEvent.press(screen.getByRole('tab', { name: 'Feira do Livro' }));
    expect(aoEscolher).toHaveBeenCalledWith('b');
  });

  it('esqueleto e entrada não aparecem para o leitor de tela além do conteúdo', async () => {
    await com(<><Esqueleto className="h-24 w-full rounded-cartao" /><EntradaNaLista indice={3}><Texto>Cocal 2026</Texto></EntradaNaLista></>);
    expect(screen.getByTestId('esqueleto', { includeHiddenElements: true }).props.accessibilityElementsHidden).toBe(true);
    expect(screen.getByText('Cocal 2026')).toBeTruthy();
  });
});

describe('teclado aberto', () => {
  it.each(['ios', 'android'] as const)('no %s a folha sobe e encolhe para caber acima do teclado', async (aparelho) => {
    const avisos = new Map<string, (evento: unknown) => void>();
    const ouvir = jest.spyOn(Keyboard, 'addListener').mockImplementation((nome, avisar) => { avisos.set(nome, avisar as (evento: unknown) => void); return { remove: jest.fn() } as never; });
    const antes = Platform.OS;
    Platform.OS = aparelho;
    await com(<FolhaQueSobe titulo="Procurar pelo nome" onFechar={jest.fn()}><Texto>lista</Texto></FolhaQueSobe>);
    const caixa = screen.getByTestId('folha-que-sobe');
    await act(async () => { await caixa.props.onLayout({ persist: jest.fn(), nativeEvent: { layout: { x: 0, y: 0, width: 360, height: 740 } } }); });
    await act(async () => avisos.get(aparelho === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow')?.({ duration: 0, easing: 'keyboard', endCoordinates: { screenX: 0, screenY: 440, width: 360, height: 300 } }));
    expect(StyleSheet.flatten(screen.getByTestId('folha-que-sobe').props.style).paddingBottom).toBe(300);
    Platform.OS = antes;
    ouvir.mockRestore();
  });

  it('marcar uma caixa fecha o teclado', async () => {
    const fechar = jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => undefined);
    const onMudar = jest.fn();
    await com(<CaixaMarcar rotulo="Li e aceito" marcado={false} onMudar={onMudar} />);
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Li e aceito' }));
    expect(fechar).toHaveBeenCalledTimes(1);
    expect(onMudar).toHaveBeenCalledWith(true);
    fechar.mockRestore();
  });

  it('o botão preso no fim fica dentro da caixa que sobe com o teclado', async () => {
    await com(<Tela titulo="Criar" voltar={jest.fn()} rodape={<Botao rotulo="Continuar" onPress={jest.fn()} />}><Texto>Nome</Texto></Tela>);
    expect(within(screen.getByTestId('acima-do-teclado')).getByRole('button', { name: 'Continuar' })).toBeTruthy();
  });

  it('a folha sobe sobre o desenho e volta quando o teclado desce', async () => {
    const avisos = new Map<string, () => void>();
    const ouvir = jest.spyOn(Keyboard, 'addListener').mockImplementation((nome, avisar) => { avisos.set(nome, avisar as () => void); return { remove: jest.fn() } as never; });
    await com(<PaginaComFolha cena={null} fundo="roxo" folha={464} titulo="Qual é o seu e-mail?" rodape={<Botao rotulo="Receber código" onPress={jest.fn()} />}><Texto>campo</Texto></PaginaComFolha>);
    const topo = () => StyleSheet.flatten(screen.getByTestId('tela-rolagem').props.contentContainerStyle).paddingTop as number;
    const fechado = topo();
    await act(async () => avisos.get('keyboardWillShow')?.());
    expect(topo()).toBeLessThan(150);
    await act(async () => avisos.get('keyboardWillHide')?.());
    expect(topo()).toBe(fechado);
    ouvir.mockRestore();
  });
});
