/**
 * 06-acessibilidade.feature: "Toda tela passa nos testes automáticos nos 3 temas".
 * Cada tela é montada com dados de exemplo e auditada em claro, escuro e alto
 * contraste: nome e papel, alvo de 48 pt, contraste de texto e nenhum corte.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { ReactNode } from 'react';
import { AccessibilityInfo, Pressable, Text } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { cores, temas } from '@acessa-evento/tokens';
import type { Tema } from '@acessa-evento/tokens';
import { ProvedorKit } from '@acessa-evento/ui';
import { ErroApi } from '../shared/api/cliente';
import type { Requisitor } from '../shared/api/cliente';
import { cofreEmMemoria } from '../shared/armazenamento/cofre';
import { sessaoEmMemoria } from '../shared/sessao/armazenamento';
import type { ApiAcesso } from '../shared/sessao/api';
import { EtapaAjuda } from '../features/acesso/EtapaAjuda';
import { FluxoAcesso } from '../features/acesso/FluxoAcesso';
import { ProvedorAgenda } from '../features/agenda/ProvedorAgenda';
import { TelaAgenda } from '../features/agenda/TelaAgenda';
import { TelaDetalhe } from '../features/agenda/TelaDetalhe';
import type { Agenda } from '../features/agenda/modelo';
import { FluxoAjuda } from '../features/ajuda/FluxoAjuda';
import { TelaAjuda } from '../features/ajuda/TelaAjuda';
import { PortariaComChamados } from '../features/acessos/PortariaComChamados';
import { chamadosFalsos, LIVRE, RITA } from '../shared/chamados/fixtures';
import { TelaLetraContraste } from '../features/perfil/TelaLetraContraste';
import { TelaOQueAjuda } from '../features/perfil/TelaOQueAjuda';
import { TelaSeusDados } from '../features/perfil/TelaSeusDados';
import { TelaTermos } from '../shared/termos/TelaTermos';
import { TelaBuscar } from '../features/inscricao/TelaBuscar';
import { TelaDoDia } from '../features/inscricao/TelaDoDia';
import { TelaEvento } from '../features/inscricao/TelaEvento';
import { TelaEventos } from '../features/inscricao/TelaEventos';
import { FluxoInscricao } from '../features/inscricao/FluxoInscricao';
import { ProvedorIngressos } from '../features/inscricao/ProvedorIngressos';
import { TelaIngressos } from '../features/inscricao/TelaIngressos';
import { EVENTO, INGRESSO, apiFalsa } from '../features/inscricao/fixtures';
import { TelaPerfil } from '../features/perfil/TelaPerfil';
import { TelaAssistente } from '../features/assistente/TelaAssistente';
import { ASSISTENTE } from '../features/assistente/fixtures';
import { ProvedorCredenciamento } from '../features/credenciamento/ProvedorCredenciamento';
import { FluxoCredenciamento } from '../features/credenciamento/FluxoCredenciamento';
import type { PropsLeitor } from '../shared/portao/LeitorCamera';
import { AGORA, CAIO, PACOTE, token } from '../features/credenciamento/fixtures';
import { ProvedorLeitor } from '../features/acessos/ProvedorLeitor';
import { FluxoLeitor } from '../features/acessos/FluxoLeitor';
import { AGORA as AGORA_LEITOR, INGRESSO_CAIO, PACOTE as PACOTE_ACESSOS, qr } from '../features/acessos/fixtures';
import { TelaAreas } from '../features/areas/TelaAreas';
import { TelaCredenciais } from '../features/areas/TelaCredenciais';
import { TelaHoje } from '../features/areas/TelaHoje';
import { TelaPortal } from '../features/areas/TelaPortal';
import { apiFalsaAreas } from '../features/areas/fixtures';
import { FluxoBoasVindas } from '../features/abertura/FluxoBoasVindas';
import { conducaoFalsa, RODA } from '../features/conducao/fixtures';
import { TelaDaConducao } from '../features/conducao/TelaDaConducao';
import { TelaMeusEventos } from '../features/conducao/TelaMeusEventos';
import { TelaInscricaoConfirmada } from '../features/inscricao/TelaInscricaoConfirmada';
import { TelaDesistirDeQual } from '../features/participacao/TelaDesistirDeQual';
import { TelaEscolherAvisos } from '../features/participacao/TelaEscolherAvisos';
import { TelaJaFoi } from '../features/perfil/TelaJaFoi';
import { TelaPagamento } from '../features/perfil/TelaPagamento';
import { TelaAvisos } from '../features/participacao/TelaAvisos';
import { TelaDenunciar } from '../features/participacao/TelaDenunciar';
import { TelaDesistir } from '../features/participacao/TelaDesistir';
import { participacaoFalsa, SEM_NADA } from '../shared/participacao/fixtures';
import { EntradaDoEvento } from '../features/montagem/EntradaDoEvento';
import { LISTAS_CHEIAS, montagemFalsa } from '../features/montagem/fixtures';
import type { EventoMontado } from '../features/montagem/modelo';
import { ProvedorDaMontagem } from '../features/montagem/ProvedorDaMontagem';
import { TelaCriar } from '../features/montagem/TelaCriar';
import { TelaDaMontagem } from '../features/montagem/TelaDaMontagem';
import { TelaErro } from '../shared/erros/TelaErro';
import { auditar, descrever } from './auditoria';
import type { No } from './auditoria';

const TODAS_AS_PECAS = ['programacao', 'salas', 'palestrantes', 'expositores', 'cupom', 'equipe', 'certificado', 'idade'];
const noEvento = (evento: Partial<EventoMontado>, tela?: string) => (
  <ProvedorDaMontagem api={montagemFalsa({ pecas: TODAS_AS_PECAS, ...evento }, LISTAS_CHEIAS)} slug="encontro-2027" cofre={cofreEmMemoria()} hoje="2027-01-10" onVoltar={jest.fn()}>
    {tela ? <TelaDaMontagem tela={tela} onIr={jest.fn()} onChamar={jest.fn()} onPedir={jest.fn()} onVoltar={jest.fn()} /> : <EntradaDoEvento novo onIr={jest.fn()} onSair={jest.fn()} />}
  </ProvedorDaMontagem>
);
/** As folhas que abrem sobre as telas de montar: a tela, o que tocar e o título que aparece. */
const FOLHAS: readonly (readonly [string | undefined, string | RegExp, string])[] = [
  [undefined, /^Dia e hora/, 'Quando vai ser?'], [undefined, /^Lugar/, 'Onde vai ser?'], [undefined, /^Ingressos/, 'Quanto custa entrar?'], [undefined, /^Para todo mundo/, 'O que vai ter para todo mundo participar?'],
  [undefined, 'Trocar a arte', 'A cara do evento'], ['programacao', /^Abertura/, 'Mudar a atividade'], ['programacao', 'Colar o resto de um texto', 'Cole a programação'], ['salas', 'Nova sala', 'Nova sala'],
  ['palestrantes', /^Escrever aqui/, 'Quem vai falar?'], ['cupom', 'Novo cupom', 'Novo cupom'], ['cupom', 'Tirar do evento', 'Tirar cupom?'], ['cupom', 'Como funciona', 'Novo cupom'],
];

const INGRESSO_DE_HOJE = { ...INGRESSO, evento: { ...INGRESSO.evento, abre: '08:00', fecha: '18:00', portao: 'Portão B, sem degraus' } };

const AGENDA: Agenda = {
  versao: 'v1',
  evento: { id: 'e', slug: 'cocal-2026', nome: 'COCAL 2026', inicio: '2026-07-01', fim: '2026-07-03', local: 'Fortaleza', fuso: 'America/Fortaleza' },
  atividades: [
    { id: 'a1', titulo: 'Abertura', resumo: 'Boas-vindas.', inicio: '2026-07-01T12:00:00Z', fim: '2026-07-01T13:00:00Z', recursos: ['libras', 'legenda'], sala: { nome: 'Auditório', local: 'Térreo', acessibilidade: 'Rampa na entrada' }, palestrantes: [{ nome: 'Ana Lima', cargo: 'Curadora' }] },
    { id: 'a2', titulo: 'Design inclusivo', resumo: null, inicio: '2026-07-01T14:00:00Z', fim: '2026-07-01T15:00:00Z', recursos: ['audiodescricao'], sala: null, palestrantes: [] },
  ],
};

const redeAgenda = (async (_m: string, caminho: string) => {
  if (caminho.endsWith('/agenda')) return { status: 200, dados: AGENDA, etag: null };
  if (caminho.endsWith('/favoritos')) return { status: 200, dados: { atividades: ['a1'] }, etag: null };
  if (caminho.endsWith('/pacote')) return { status: 200, dados: PACOTE, etag: null };
  return { status: 204, dados: undefined, etag: null };
}) as Requisitor;

const apiAcesso = {
  pedirCodigo: jest.fn(async () => undefined),
  entrar: jest.fn(async () => ({ token: 't', conta: { id: 'p', email: 'a@b.co', nomeCracha: null, primeiroAcessoPendente: true, versaoTermos: 'v' } })),
  obterConta: jest.fn(),
  concluirPrimeiroAcesso: jest.fn(),
  sair: jest.fn(),
  exportar: jest.fn(),
  excluir: jest.fn(),
} as unknown as ApiAcesso;

function LeitorFalso({ onLer }: PropsLeitor) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Simular leitura" style={{ minHeight: 48 }} onPress={() => onLer(token(CAIO))}>
      <Text>Câmera</Text>
    </Pressable>
  );
}

const redeLeitor = (async (_m: string, caminho: string) =>
  ({ status: 200, dados: caminho.endsWith('/pacote') ? PACOTE_ACESSOS : { resultado: [] }, etag: null })) as Requisitor;

function CameraDoLeitor({ onLer }: PropsLeitor) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Simular leitura" style={{ minHeight: 48 }} onPress={() => onLer(qr({ i: INGRESSO_CAIO }))}>
      <Text>Câmera</Text>
    </Pressable>
  );
}

const leitorPorPonto = () => (
  <ProvedorLeitor slug="jornada-2027" requisitar={redeLeitor} cofre={cofreEmMemoria()} gerarId={() => '00000000-0000-4000-8000-000000000009'} agora={() => AGORA_LEITOR}>
    <FluxoLeitor Leitor={CameraDoLeitor} vibrar={jest.fn()} onSair={jest.fn()} agora={() => AGORA_LEITOR} />
  </ProvedorLeitor>
);
const lerNoPonto = async (ponto: string, titulo: string) => {
  await fireEvent.press(await screen.findByRole('radio', { name: ponto }));
  await fireEvent.press(screen.getByRole('button', { name: 'Abrir a câmera' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Simular leitura' }));
  await screen.findByRole('header', { name: titulo });
};

const servicoAssistente = { salvo: async () => ASSISTENTE, sincronizar: async () => ASSISTENTE, avaliar: async () => undefined, enviarPendentes: async () => 0 };

interface Caso {
  readonly tela: string;
  readonly montar: () => ReactNode;
  /** Espera a tela ficar pronta e, se preciso, navega até o estado auditado. */
  readonly preparar: () => Promise<unknown>;
}

const CASOS: readonly Caso[] = [
  { tela: 'Erro inesperado', montar: () => <TelaErro onTentarDeNovo={jest.fn()} />, preparar: () => screen.findByRole('button', { name: 'Tentar de novo' }) },
  { tela: 'Entrar: convite', montar: () => <FluxoAcesso api={apiAcesso} sessao={sessaoEmMemoria()} cofre={cofreEmMemoria()} onPronto={jest.fn()} onExplorar={jest.fn()} />, preparar: () => screen.findByRole('button', { name: 'Usar meu e-mail' }) },
  { tela: 'Entrar: e-mail', montar: () => <FluxoAcesso api={apiAcesso} sessao={sessaoEmMemoria()} cofre={cofreEmMemoria()} onPronto={jest.fn()} />, preparar: () => screen.findByRole('button', { name: 'Receber código' }) },
  {
    tela: 'Agenda',
    montar: () => <ProvedorAgenda slug="cocal-2026" requisitar={redeAgenda} cofre={cofreEmMemoria()}><TelaAgenda evento={{ nome: 'COCAL 2026', quando: 'De 1 a 3 de julho' }} onVoltar={jest.fn()} onAbrir={jest.fn()} agora={() => new Date('2026-07-01T12:30:00Z')} /></ProvedorAgenda>,
    preparar: () => screen.findByRole('header', { name: /^Agora/ }),
  },
  {
    tela: 'Detalhe da palestra',
    montar: () => <ProvedorAgenda slug="cocal-2026" requisitar={redeAgenda} cofre={cofreEmMemoria()}><TelaDetalhe atividadeId="a1" onVoltar={jest.fn()} /></ProvedorAgenda>,
    preparar: () => screen.findByRole('header', { name: 'Abertura' }),
  },
  { tela: 'Eventos', montar: () => <TelaEventos api={apiFalsa().api} onAbrir={jest.fn()} onVerIngresso={jest.fn()} hoje="2026-06-20" />, preparar: async () => fireEvent.press(await screen.findByRole('button', { name: /^COCAL 2026/ })) },
  {
    tela: 'Eventos sem resultado',
    montar: () => <TelaEventos api={apiFalsa(undefined, { eventos: jest.fn(async () => []) }).api} onAbrir={jest.fn()} onVerIngresso={jest.fn()} hoje="2026-06-20" />,
    preparar: () => screen.findByText('Nenhum evento por enquanto'),
  },
  { tela: 'Buscar', montar: () => <TelaBuscar api={apiFalsa().api} hoje="2026-06-20" onAbrir={jest.fn()} onVoltar={jest.fn()} />, preparar: () => screen.findByText('2 eventos') },
  { tela: 'Hoje: chegar', montar: () => <TelaDoDia ingresso={INGRESSO_DE_HOJE} agora={null} acao={null} hoje="2026-06-20" />, preparar: () => screen.findByRole('button', { name: 'Como chegar' }) },
  { tela: 'Hoje: entrar', montar: () => <TelaDoDia ingresso={INGRESSO_DE_HOJE} agora={null} acao={null} hoje="2026-06-20" />, preparar: async () => { await fireEvent.press(await screen.findByRole('tab', { name: 'Entrar' })); await screen.findByRole('image', { name: /QR do ingresso/ }); } },
  { tela: 'Ajuda', montar: () => <TelaAjuda onVoltar={jest.fn()} onResolver={jest.fn()} onEscrever={jest.fn()} />, preparar: async () => { await fireEvent.press(await screen.findByRole('button', { name: 'Perdi algo' })); await fireEvent.press(screen.getByRole('button', { name: 'Fechar' })); await fireEvent.press(screen.getByRole('button', { name: 'Posso sair e voltar?' })); } },
  { tela: 'Ajuda no dia, onde você está', montar: () => <FluxoAjuda api={chamadosFalsos()} evento={{ slug: 'feira', nome: 'Feira Nordeste' }} interesses={{ recursos: ['libras'], tipos: [] }} onVoltar={jest.fn()} onResolver={jest.fn()} onEscrever={jest.fn()} />, preparar: async () => { await fireEvent.press(await screen.findByRole('button', { name: 'Chamar a equipe' })); await screen.findByRole('radio', { name: 'Sala 2' }); } },
  { tela: 'Conversa com a equipe', montar: () => <FluxoAjuda api={chamadosFalsos({ meu: async () => ({ ...LIVRE, mensagens: [{ id: 'm1', daEquipe: false, texto: 'Onde tem água?', criadaEm: '2027-01-10T12:00:00Z' }, { id: 'm2', daEquipe: true, texto: 'No balcão.', criadaEm: '2027-01-10T12:01:00Z' }] }) })} evento={{ slug: 'feira', nome: 'Feira Nordeste' }} interesses={{ recursos: ['libras'], tipos: [] }} onVoltar={jest.fn()} onResolver={jest.fn()} onEscrever={jest.fn()} />, preparar: async () => { await fireEvent.press(await screen.findByRole('button', { name: 'Mandar mensagem' })); await screen.findByRole('button', { name: 'Venha até mim' }); } },
  { tela: 'Alguém vem', montar: () => <FluxoAjuda api={chamadosFalsos({ meu: async () => ({ ...LIVRE, chamado: { id: 'meu', lugar: 'Sala 2', situacao: 'a_caminho', quemVai: 'Bia' } }) })} evento={{ slug: 'feira', nome: 'Feira Nordeste' }} interesses={{ recursos: ['libras'], tipos: [] }} onVoltar={jest.fn()} onResolver={jest.fn()} onEscrever={jest.fn()} />, preparar: async () => { await screen.findByRole('header', { name: 'Bia vai até você' }); } },
  { tela: 'Chamados da portaria', montar: () => <PortariaComChamados api={chamadosFalsos()} slug="feira" aoChegar={jest.fn()} onSair={jest.fn()} leitor={(navegacao) => <>{navegacao}</>} />, preparar: async () => { await fireEvent.press(await screen.findByRole('tab', { name: 'Chamados, 2 esperando' })); await screen.findByRole('button', { name: 'Eu vou' }); } },
  { tela: 'Indo até a pessoa', montar: () => <PortariaComChamados api={chamadosFalsos({ doEvento: async () => [{ ...RITA, souEu: true, quemVai: 'Bia' }] })} slug="feira" aoChegar={jest.fn()} onSair={jest.fn()} leitor={(navegacao) => <>{navegacao}</>} />, preparar: async () => { await fireEvent.press(await screen.findByRole('tab', { name: 'Chamados' })); await screen.findByRole('button', { name: 'Já achei' }); } },
  { tela: 'Letra e contraste', montar: () => <TelaLetraContraste onVoltar={jest.fn()} />, preparar: () => screen.findByRole('switch', { name: 'Contraste alto' }) },
  { tela: 'O que ajuda você', montar: () => <TelaOQueAjuda interesses={undefined} onMudar={jest.fn()} onVoltar={jest.fn()} />, preparar: () => screen.findByRole('checkbox', { name: 'Libras' }) },
  { tela: 'Seus dados', montar: () => <TelaSeusDados nome="Ana" email="ana@exemplo.org" onBaixarDados={jest.fn()} onExcluirConta={jest.fn()} onVoltar={jest.fn()} />, preparar: () => screen.findByRole('button', { name: 'Excluir a conta' }) },
  { tela: 'Escolher avisos', montar: () => <TelaEscolherAvisos cofre={cofreEmMemoria()} onVoltar={jest.fn()} />, preparar: () => screen.findByRole('switch', { name: /^Vai começar/ }) },
  { tela: 'Já foi', montar: () => <TelaJaFoi eventos={[INGRESSO.evento, { ...INGRESSO.evento, slug: 'dois' }]} onVoltar={jest.fn()} />, preparar: () => screen.findByRole('header', { name: 'Já foi a 2 eventos' }) },
  { tela: 'Pagamento', montar: () => <TelaPagamento hoje="2027-01-10" recibos={[{ id: 'r1', evento: 'Sarau', em: '2027-01-02T12:00:00Z', valorCentavos: 2000, cancelado: false }]} onVoltar={jest.fn()} />, preparar: () => screen.findByRole('header', { name: 'Recibos' }) },
  { tela: 'De qual desistir', montar: () => <TelaDesistirDeQual eventos={[INGRESSO.evento]} onEscolher={jest.fn()} onVoltar={jest.fn()} />, preparar: () => screen.findByRole('button', { name: /^COCAL/ }) },
  { tela: 'Termos', montar: () => <TelaTermos inicial="termos" onVoltar={jest.fn()} />, preparar: async () => fireEvent.press(await screen.findByRole('button', { name: 'Sua conta' })) },
  { tela: 'Página do evento', montar: () => <TelaEvento slug="cocal-2026" api={apiFalsa().api} jaInscrito={false} onInscrever={jest.fn()} onVerIngresso={jest.fn()} onVoltar={jest.fn()} />, preparar: () => screen.findByRole('button', { name: /^Quero ir/ }) },
  {
    tela: 'Escolha do ingresso',
    montar: () => <FluxoInscricao evento={EVENTO} api={apiFalsa().api} gerarChave={() => 'chave'} onConcluido={jest.fn()} onVerIngresso={jest.fn()} onCancelar={jest.fn()} />,
    preparar: () => screen.findByRole('radio', { name: /Um dia/ }),
  },
  {
    tela: 'Pagamento',
    montar: () => <FluxoInscricao evento={EVENTO} api={apiFalsa().api} gerarChave={() => 'chave'} onConcluido={jest.fn()} onVerIngresso={jest.fn()} onCancelar={jest.fn()} />,
    preparar: async () => {
      await fireEvent.press(await screen.findByRole('radio', { name: /^Congressista/ }));
      await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
      await fireEvent.press(screen.getByRole('switch', { name: 'Intérprete de Libras' }));
      await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
      await fireEvent.press(screen.getByRole('radio', { name: 'Cartão de crédito' }));
    },
  },
  {
    tela: 'Ingresso',
    montar: () => <ProvedorIngressos api={apiFalsa(undefined, { ingressos: jest.fn(async () => [{ ...INGRESSO, checkin: { em: '2026-07-01T11:12:00.000Z', portao: 'Portão 1' } }]) }).api} cofre={cofreEmMemoria()}><TelaIngressos hoje="2026-07-01" evento="cocal-2026" onVerEventos={jest.fn()} /></ProvedorIngressos>,
    preparar: () => screen.findByRole('image', { name: /QR do ingresso/ }),
  },
  { tela: 'Ingressos', montar: () => <ProvedorIngressos api={apiFalsa().api} cofre={cofreEmMemoria()}><TelaIngressos hoje="2026-07-01" onVerEventos={jest.fn()} /></ProvedorIngressos>, preparar: () => screen.findByRole('header', { name: 'Hoje' }) },
  { tela: 'Ingresso de evento que passou', montar: () => <ProvedorIngressos api={apiFalsa(undefined, { ingressos: jest.fn(async () => [{ ...INGRESSO, checkin: { em: '2026-07-01T11:12:00.000Z', portao: 'Portão 1' } }]) }).api} cofre={cofreEmMemoria()}><TelaIngressos hoje="2026-08-01" evento="cocal-2026" onVerEventos={jest.fn()} /></ProvedorIngressos>, preparar: () => screen.findByRole('header', { name: 'Você foi!' }) },
  { tela: 'Perfil', montar: () => <TelaPerfil nome="Ana" jaFoi={[INGRESSO.evento, { ...INGRESSO.evento, slug: 'dois' }]} ajudas="Libras" avisosNovos={1} equipe={{ texto: 'Feira', onAbrir: jest.fn() }} organiza={false} ir={jest.fn()} onSair={jest.fn()} />, preparar: () => screen.findByRole('button', { name: 'Sair da conta' }) },
  {
    tela: 'Assistente do evento',
    montar: () => <TelaAssistente servico={servicoAssistente} abrirLink={jest.fn()} onFechar={jest.fn()} />,
    preparar: () => screen.findByRole('button', { name: 'Acessibilidade' }),
  },
  {
    tela: 'Resposta do assistente',
    montar: () => <TelaAssistente servico={servicoAssistente} abrirLink={jest.fn()} onFechar={jest.fn()} />,
    preparar: async () => {
      await fireEvent.press(await screen.findByRole('button', { name: 'Acessibilidade' }));
      await fireEvent.press(screen.getByRole('button', { name: 'Intérprete de Libras' }));
    },
  },
  {
    tela: 'Leitor de QR',
    montar: () => <ProvedorCredenciamento slug="cocal-2026" requisitar={redeAgenda} cofre={cofreEmMemoria()} gerarId={() => '00000000-0000-4000-8000-000000000001'} agora={() => AGORA}><FluxoCredenciamento Leitor={LeitorFalso} vibrar={jest.fn()} onSair={jest.fn()} agora={() => AGORA} /></ProvedorCredenciamento>,
    preparar: async () => {
      await screen.findByRole('button', { name: 'Simular leitura' });
    },
  },
  {
    tela: 'Resultado do check-in',
    montar: () => <ProvedorCredenciamento slug="cocal-2026" requisitar={redeAgenda} cofre={cofreEmMemoria()} gerarId={() => '00000000-0000-4000-8000-000000000001'} agora={() => AGORA}><FluxoCredenciamento Leitor={LeitorFalso} vibrar={jest.fn()} onSair={jest.fn()} agora={() => AGORA} /></ProvedorCredenciamento>,
    preparar: async () => {
      await fireEvent.press(screen.getByRole('button', { name: 'Simular leitura' }));
      await screen.findByRole('header', { name: 'Pode entrar' });
    },
  },
  { tela: 'Boas-vindas: abertura', montar: () => <FluxoBoasVindas onEntrar={jest.fn()} />, preparar: () => screen.findByRole('button', { name: 'Começar' }) },
  { tela: 'Boas-vindas: guia', montar: () => <FluxoBoasVindas onEntrar={jest.fn()} />, preparar: async () => fireEvent.press(await screen.findByRole('button', { name: 'Começar' })) },
  { tela: 'O que ajuda, na primeira vez', montar: () => <EtapaAjuda cofre={cofreEmMemoria()} onPronto={jest.fn()} />, preparar: async () => fireEvent.press(await screen.findByRole('checkbox', { name: 'Libras' })) },
  { tela: 'Avisos', montar: () => <TelaAvisos onEscolher={jest.fn()} api={participacaoFalsa({ avisos: jest.fn(async () => [{ id: 'a1', titulo: 'Mudou de dia', corpo: 'Agora é 31/01.', urgente: true, publicadoEm: '2027-01-02T12:00:00Z', lido: false, evento: { slug: 'sarau', nome: 'Sarau' } }]) })} onAbrir={jest.fn()} onVoltar={jest.fn()} />, preparar: () => screen.findByRole('button', { name: /^Novo/ }) },
  { tela: 'Não posso ir', montar: () => <TelaDesistir evento={INGRESSO.evento} api={participacaoFalsa({ relacao: jest.fn(async () => ({ ...SEM_NADA, ingresso: { id: 'i1', desistirAte: '2026-07-03', valorCentavos: 0, certificado: false } })) })} onDesistiu={jest.fn()} onVoltar={jest.fn()} onVerEventos={jest.fn()} />, preparar: () => screen.findByRole('button', { name: 'Devolver o ingresso' }) },
  { tela: 'Denunciar', montar: () => <TelaDenunciar slug="sarau" api={participacaoFalsa()} onVoltar={jest.fn()} />, preparar: () => screen.findByRole('radio', { name: 'Tem algo ofensivo' }) },
  { tela: 'Você vai', montar: () => <TelaInscricaoConfirmada ingresso={INGRESSO} onVerIngresso={jest.fn()} onFechar={jest.fn()} />, preparar: () => screen.findByRole('header', { name: 'Caio, você vai!' }) },
  { tela: 'Meus eventos', montar: () => <TelaMeusEventos api={conducaoFalsa()} hoje="2027-01-10" onAbrir={jest.fn()} onCriar={jest.fn()} onVoltar={jest.fn()} />, preparar: () => screen.findByRole('button', { name: /^Roda de Libras/ }) },
  { tela: 'Painel do evento', montar: () => noEvento({}), preparar: () => screen.findByRole('button', { name: 'Abrir inscrições' }) },
  { tela: 'Painel aberto', montar: () => noEvento({ publicado: true, confirmados: 12 }), preparar: () => screen.findByRole('button', { name: 'Ver os números' }) },
  { tela: 'Painel em conferência', montar: () => noEvento({ emConferencia: true }), preparar: () => screen.findByRole('button', { name: 'Continuar montando' }) },
  ...['procurar', ...TODAS_AS_PECAS, 'numeros', 'publico', 'receber', 'foto'].map((tela): Caso => ({ tela: `Montar: ${tela}`, montar: () => noEvento({ confirmados: 12, vagas: 100 }, tela), preparar: () => screen.findAllByRole('header') })),
  ...FOLHAS.map(([tela, toque, titulo]): Caso => ({
    tela: `Folha: ${titulo} (${String(toque)})`, montar: () => noEvento({}, tela),
    preparar: async () => { await fireEvent.press(await screen.findByRole('button', { name: toque })); await screen.findAllByRole('header', { name: titulo }); },
  })),
  ...(['pessoas', 'mudar', 'avisos'] as const).map((tela): Caso => ({
    tela: `Cuidar: ${tela}`,
    montar: () => <TelaDaConducao tela={tela} evento={RODA} api={conducaoFalsa()} onMudou={jest.fn()} onMeusEventos={jest.fn()} onVoltar={jest.fn()} />,
    preparar: async () => (tela === 'pessoas' ? fireEvent.press(await screen.findByRole('button', { name: /^Bia/ })) : screen.findAllByRole('header')),
  })),
  { tela: 'Novo evento', montar: () => <TelaCriar api={{ criar: async () => 'novo' }} quemCria="Ana" onCriado={jest.fn()} onSair={jest.fn()} />, preparar: async () => { await fireEvent.press(await screen.findByRole('button', { name: 'Criar' })); await screen.findByText('Escreva o nome, com 3 letras ou mais.'); } },
  {
    tela: 'Minhas áreas',
    montar: () => <TelaAreas api={apiFalsaAreas().api} onHoje={jest.fn()} onLeitor={jest.fn()} onPortal={jest.fn()} onCredenciais={jest.fn()} onVoltar={jest.fn()} />,
    preparar: () => screen.findByRole('header', { name: 'Convites' }),
  },
  {
    tela: 'Chegou o dia',
    montar: () => <TelaHoje api={apiFalsaAreas().api} slug="jornada-2027" onLeitor={jest.fn()} onVoltar={jest.fn()} />,
    preparar: () => screen.findByRole('header', { name: 'Pede atenção' }),
  },
  {
    tela: 'Minhas credenciais',
    montar: () => <TelaCredenciais api={apiFalsaAreas().api} cofre={cofreEmMemoria()} onVoltar={jest.fn()} />,
    preparar: () => screen.findByRole('image', { name: /QR da credencial/ }),
  },
  {
    tela: 'Espaço do expositor',
    montar: () => <TelaPortal api={apiFalsaAreas().api} id="pe1" onVoltar={jest.fn()} />,
    preparar: async () => {
      await fireEvent.press(await screen.findByRole('button', { name: 'Escolher estande' }));
      await fireEvent.press(screen.getByRole('button', { name: 'Ler o contrato' }));
    },
  },
  { tela: 'Leitor por ponto', montar: leitorPorPonto, preparar: () => screen.findByRole('radio', { name: 'Porta VIP' }) },
  { tela: 'Leitura liberada com meia-entrada a conferir', montar: leitorPorPonto, preparar: () => lerNoPonto('Portão 1', 'Pode entrar') },
  { tela: 'Leitura barrada na zona', montar: leitorPorPonto, preparar: () => lerNoPonto('Porta VIP', 'Não entra aqui') },
];

const MATRIZ = CASOS.flatMap((caso) => temas.map((tema) => [caso.tela, tema, caso] as const));

beforeEach(() => jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined));
afterEach(() => jest.restoreAllMocks());

describe('auditoria de acessibilidade', () => {
  it.each(MATRIZ)('%s no tema %s: sem violações', async (_tela, tema: Tema, caso) => {
    await render(<ProvedorKit temaForcado={tema}>{caso.montar()}</ProvedorKit>);
    await caso.preparar();
    const violacoes = auditar(screen.toJSON() as No | No[] | null, cores[tema].surface000);
    expect(descrever(violacoes)).toBe('');
  });

  it('o auditor pega controle sem nome, alvo pequeno, contraste baixo e texto cortado', async () => {
    await render(
      <>
        {/* Controles quebrados de propósito, para provar que o auditor os pega. */}
        {/* eslint-disable-next-line acessibilidade/toque-com-nome */}
        <Pressable accessibilityRole="button" style={{ height: 30 }} onPress={jest.fn()} />
        {/* eslint-disable-next-line acessibilidade/toque-com-papel */}
        <Pressable onPress={jest.fn()} style={{ minHeight: 48 }}><Text>Sem papel</Text></Pressable>
        <Text style={{ color: '#999999', fontSize: 16 }}>Cinza claro</Text>
        <Text numberOfLines={1} style={{ color: '#000000' }}>Título cortado</Text>
      </>,
    );
    const regras = auditar(screen.toJSON() as No | No[] | null, '#ffffff').map((violacao) => violacao.regra).sort();
    expect(regras).toEqual(['alvo', 'contraste', 'corte', 'nome', 'papel']);
  });
});

describe('fonte em 200% e movimento', () => {
  it('nenhum texto do app limita linhas nem a escala da fonte', () => {
    const raiz = path.join(__dirname, '..');
    const arquivos: string[] = [];
    const andar = (pasta: string) => {
      for (const entrada of fs.readdirSync(pasta, { withFileTypes: true })) {
        const caminho = path.join(pasta, entrada.name);
        if (entrada.isDirectory() && entrada.name !== 'testes') andar(caminho);
        else if (/\.tsx?$/.test(entrada.name) && !/\.test\.tsx?$/.test(entrada.name)) arquivos.push(caminho);
      }
    };
    andar(raiz);
    const proibido = /numberOfLines|ellipsizeMode|maxFontSizeMultiplier|allowFontScaling=\{false\}|\bAnimated\b|LayoutAnimation/;
    const achados = arquivos.filter((arquivo) => proibido.test(fs.readFileSync(arquivo, 'utf8'))).map((arquivo) => path.relative(raiz, arquivo));
    expect(achados).toEqual([]);
    // Todo toque passa pelo Tocavel, que tem o anel de foco: nada de Pressable solto.
    const soltos = arquivos.filter((arquivo) => !arquivo.endsWith('Tocavel.tsx') && /<Pressable\b/.test(fs.readFileSync(arquivo, 'utf8'))).map((arquivo) => path.relative(raiz, arquivo));
    expect(soltos).toEqual([]);
  });
});

it('sem violações também nos estados de erro e sem internet', async () => {
  const offline = (async () => { throw new ErroApi(0, 'sem_conexao', 'Sem internet.'); }) as Requisitor;
  for (const tema of temas) {
    await render(<ProvedorKit temaForcado={tema}><ProvedorAgenda slug="cocal-2026" requisitar={offline} cofre={cofreEmMemoria()}><TelaAgenda evento={{ nome: 'COCAL 2026', quando: 'De 1 a 3 de julho' }} onVoltar={jest.fn()} onAbrir={jest.fn()} /></ProvedorAgenda></ProvedorKit>);
    await screen.findByRole('header', { name: 'Agenda indisponível' });
    expect(descrever(auditar(screen.toJSON() as No | No[] | null, cores[tema].surface000))).toBe('');
  }
});
