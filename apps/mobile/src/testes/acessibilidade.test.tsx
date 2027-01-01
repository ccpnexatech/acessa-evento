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
import { FluxoAcesso } from '../features/acesso/FluxoAcesso';
import { ProvedorAgenda } from '../features/agenda/ProvedorAgenda';
import { TelaAgenda } from '../features/agenda/TelaAgenda';
import { TelaDetalhe } from '../features/agenda/TelaDetalhe';
import type { Agenda } from '../features/agenda/modelo';
import { TelaAjuda } from '../features/ajuda/TelaAjuda';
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
import { TelaPainel } from '../features/conducao/TelaPainel';
import { TelaInscricaoConfirmada } from '../features/inscricao/TelaInscricaoConfirmada';
import { TelaAvisos } from '../features/participacao/TelaAvisos';
import { TelaDenunciar } from '../features/participacao/TelaDenunciar';
import { TelaDesistir } from '../features/participacao/TelaDesistir';
import { participacaoFalsa, SEM_NADA } from '../shared/participacao/fixtures';
import { FluxoOrganizar } from '../features/organizar/FluxoOrganizar';
import { TelaCapa } from '../features/organizar/TelaCapa';
import type { ApiMontar } from '../features/organizar/api';
import { TelaErro } from '../shared/erros/TelaErro';
import { auditar, descrever } from './auditoria';
import type { No } from './auditoria';

const apiOrganizarFalsa: ApiMontar = {
  organizacoes: async () => [],
  criarOrganizacao: async () => 'o1',
  criarEvento: async (_organizacaoId, novoEvento) => novoEvento.slug,
  completar: async () => undefined, criarVagas: async () => undefined,
};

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
  await fireEvent.press(screen.getByRole('button', { name: 'Ler QR' }));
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
  { tela: 'Entrar', montar: () => <FluxoAcesso api={apiAcesso} sessao={sessaoEmMemoria()} onPronto={jest.fn()} onExplorar={jest.fn()} />, preparar: () => screen.findByRole('button', { name: 'Receber código' }) },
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
  { tela: 'Ajuda', montar: () => <TelaAjuda onVoltar={jest.fn()} onResolver={jest.fn()} onEscrever={jest.fn()} />, preparar: async () => { await fireEvent.press(await screen.findByRole('button', { name: 'Perdi algo' })); await fireEvent.press(screen.getByRole('button', { name: 'Posso sair e voltar?' })); } },
  { tela: 'Letra e contraste', montar: () => <TelaLetraContraste onVoltar={jest.fn()} />, preparar: () => screen.findByRole('switch', { name: 'Contraste alto' }) },
  { tela: 'O que ajuda você', montar: () => <TelaOQueAjuda interesses={undefined} onMudar={jest.fn()} onVoltar={jest.fn()} />, preparar: () => screen.findByRole('switch', { name: 'Libras' }) },
  { tela: 'Seus dados', montar: () => <TelaSeusDados nome="Ana" email="ana@exemplo.org" onBaixarDados={jest.fn()} onExcluirConta={jest.fn()} onVoltar={jest.fn()} />, preparar: () => screen.findByRole('button', { name: 'Excluir minha conta' }) },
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
      await fireEvent.press(await screen.findByRole('button', { name: 'Ler QR' }));
      await screen.findByRole('button', { name: 'Simular leitura' });
    },
  },
  {
    tela: 'Resultado do check-in',
    montar: () => <ProvedorCredenciamento slug="cocal-2026" requisitar={redeAgenda} cofre={cofreEmMemoria()} gerarId={() => '00000000-0000-4000-8000-000000000001'} agora={() => AGORA}><FluxoCredenciamento Leitor={LeitorFalso} vibrar={jest.fn()} onSair={jest.fn()} agora={() => AGORA} /></ProvedorCredenciamento>,
    preparar: async () => {
      await fireEvent.press(await screen.findByRole('button', { name: 'Ler QR' }));
      await fireEvent.press(screen.getByRole('button', { name: 'Simular leitura' }));
      await screen.findByRole('header', { name: 'Pode entrar' });
    },
  },
  { tela: 'Boas-vindas: abertura', montar: () => <FluxoBoasVindas cofre={cofreEmMemoria()} onEntrar={jest.fn()} onExplorar={jest.fn()} />, preparar: () => screen.findByRole('button', { name: 'Começar' }) },
  {
    tela: 'Boas-vindas: como ver',
    montar: () => <FluxoBoasVindas cofre={cofreEmMemoria()} onEntrar={jest.fn()} onExplorar={jest.fn()} rever />,
    preparar: () => screen.findByRole('radio', { name: 'Como o sistema' }),
  },
  {
    tela: 'Boas-vindas: interesses',
    montar: () => <FluxoBoasVindas cofre={cofreEmMemoria()} onEntrar={jest.fn()} onExplorar={jest.fn()} rever />,
    preparar: async () => {
      await fireEvent.press(await screen.findByRole('button', { name: 'Continuar' }));
      await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
      await fireEvent.press(screen.getByRole('togglebutton', { name: 'Shows' }));
    },
  },
  {
    tela: 'Boas-vindas: o que o app pede',
    montar: () => <FluxoBoasVindas cofre={cofreEmMemoria()} onEntrar={jest.fn()} onExplorar={jest.fn()} rever />,
    preparar: async () => {
      for (let indice = 0; indice < 3; indice++) await fireEvent.press(await screen.findByRole('button', { name: 'Continuar' }));
      await screen.findByRole('header', { name: 'O que o app pede, e por quê' });
    },
  },
  { tela: 'Avisos', montar: () => <TelaAvisos api={participacaoFalsa({ avisos: jest.fn(async () => [{ id: 'a1', titulo: 'Mudou de dia', corpo: 'Agora é 31/01.', urgente: true, publicadoEm: '2027-01-02T12:00:00Z', lido: false, evento: { slug: 'sarau', nome: 'Sarau' } }]) })} onAbrir={jest.fn()} onVoltar={jest.fn()} />, preparar: () => screen.findByRole('button', { name: /^Novo/ }) },
  { tela: 'Não posso ir', montar: () => <TelaDesistir evento={INGRESSO.evento} api={participacaoFalsa({ relacao: jest.fn(async () => ({ ...SEM_NADA, ingresso: { id: 'i1', desistirAte: '2026-07-03', valorCentavos: 0, certificado: false } })) })} onDesistiu={jest.fn()} onVoltar={jest.fn()} onVerEventos={jest.fn()} />, preparar: () => screen.findByRole('button', { name: 'Devolver o ingresso' }) },
  { tela: 'Denunciar', montar: () => <TelaDenunciar slug="sarau" api={participacaoFalsa()} onVoltar={jest.fn()} />, preparar: () => screen.findByRole('radio', { name: 'Tem algo ofensivo' }) },
  { tela: 'Você vai', montar: () => <TelaInscricaoConfirmada ingresso={INGRESSO} onVerIngresso={jest.fn()} onFechar={jest.fn()} />, preparar: () => screen.findByRole('header', { name: 'Caio, você vai!' }) },
  { tela: 'Meus eventos', montar: () => <TelaMeusEventos api={conducaoFalsa()} hoje="2027-01-10" onAbrir={jest.fn()} onCriar={jest.fn()} onVoltar={jest.fn()} />, preparar: () => screen.findByRole('button', { name: /^Roda de Libras/ }) },
  { tela: 'Painel do evento', montar: () => <TelaPainel evento={RODA} api={conducaoFalsa()} hoje="2027-01-10" onMudou={jest.fn()} onIr={jest.fn()} onVerPagina={jest.fn()} onChegouODia={jest.fn()} onFoto={jest.fn()} onVoltar={jest.fn()} />, preparar: () => screen.findByRole('button', { name: 'Abrir inscrições' }) },
  { tela: 'Painel em conferência', montar: () => <TelaPainel evento={{ ...RODA, emConferencia: true }} api={conducaoFalsa()} hoje="2027-01-10" onMudou={jest.fn()} onIr={jest.fn()} onVerPagina={jest.fn()} onChegouODia={jest.fn()} onFoto={jest.fn()} onVoltar={jest.fn()} />, preparar: () => screen.findByRole('button', { name: 'Continuar montando' }) },
  ...(['pecas', 'pessoas', 'numeros', 'mudar', 'arte', 'avisos', 'quando', 'idade'] as const).map((tela): Caso => ({
    tela: `Painel: ${tela}`,
    montar: () => <TelaDaConducao tela={tela} evento={RODA} api={conducaoFalsa()} onMudou={jest.fn()} onIr={jest.fn()} onCompartilhar={jest.fn()} onVoltar={jest.fn()} />,
    preparar: async () => (tela === 'numeros' ? screen.findByText('menos de 5') : tela === 'pessoas' ? screen.findByRole('button', { name: /^Bia/ }) : screen.findAllByRole('header')),
  })),
  {
    tela: 'Montar meu evento',
    montar: () => <FluxoOrganizar api={apiOrganizarFalsa} onPainel={jest.fn()} onSair={jest.fn()} hoje="2026-12-20" />,
    preparar: async () => {
      await fireEvent.press(await screen.findByRole('button', { name: 'Criar' }));
      await screen.findByText('Escolha que tipo de evento é.');
    },
  },
  {
    tela: 'Foto da capa',
    montar: () => (
      <TelaCapa
        slug="forro-2027"
        api={{ capa: async () => ({ nome: 'Forró', capaUrl: 'https://exemplo.org/a.jpg', capaDescricao: 'Palco com bandeirolas', podeTrocar: true }), trocarCapa: async () => undefined }}
        onVoltar={jest.fn()}
      />
    ),
    preparar: () => screen.findByRole('image', { name: 'Palco com bandeirolas' }),
  },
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
