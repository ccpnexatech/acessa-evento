/**
 * Jornada do participante, ponta a ponta, no app nativo com a API e o banco reais:
 *   features/01 (acesso) → features/02 (inscrição) → features/04 (ingresso sem internet).
 * Os testes rodam em ordem e dependem um do outro: é uma pessoa usando o app.
 */
import { by, device, element, expect, waitFor } from 'detox';
import { abrirAppNovo, aba, campo, controle, emailNovo, entrarComoNovo, rede, rotulo, soAndroid, tocar, verRotulo, verTexto } from './apoio';

const EVENTO = 'Simulação Picote';
const email = emailNovo('p');

describe('Participante', () => {
  beforeAll(async () => {
    rede(true);
    await abrirAppNovo();
  });

  afterAll(() => {
    rede(true);
  });

  it('entra só com o e-mail e o código, sem senha', async () => {
    await entrarComoNovo(email, 'Ana Participante');
    await expect(aba('ingressos')).toBeVisible();
  });

  it('se inscreve pedindo intérprete de Libras e recebe o ingresso', async () => {
    await aba('ingressos').tap();
    await verTexto('Você ainda não tem ingresso.');
    await tocar('Ver eventos');

    await verTexto('Eventos');
    // A vitrine tem vários eventos: a busca (sem acento) traz o da simulação para o topo.
    await rotulo('Buscar evento').tap();
    await campo('Buscar eventos').replaceText('simulacao');
    // No iPhone o teclado cobre o cartão logo abaixo dos filtros; no Android a tela encolhe sozinha.
    if (device.getPlatform() === 'ios') await campo('Buscar eventos').tapReturnKey();
    await waitFor(rotulo(new RegExp(`^${EVENTO}\\..*`))).toBeVisible().withTimeout(20_000);
    await rotulo(new RegExp(`^${EVENTO}\\..*`)).tap();
    await tocar(/^Quero ir.*/);

    await verTexto('Qual ingresso?');
    await controle(/^Cortesia, .*/).tap();
    await tocar('Continuar');

    await verTexto('O que ajuda você?');
    await controle('Intérprete de Libras').tap();
    // Cortesia é de graça: sem pagamento, este passo já garante o ingresso (ADR 0056).
    await tocar('Garantir meu ingresso');

    await verTexto('Ana, você vai!', 30_000);
    await tocar('Ver meu ingresso');
    await verRotulo(/^QR do ingresso de Ana Participante\..*/);
    // O ingresso vira ali mesmo; o botão agora leva à aba, com ele aberto (ADR 0060).
    await tocar('Ir para os ingressos');
    await verTexto('Funciona sem internet');
  });

  // Android only: o simulador do iOS não corta a rede por comando (ADR 0032, seção iOS).
  soAndroid('mostra o ingresso sem internet, depois de fechar e abrir o app', async () => {
    rede(false);
    await device.launchApp({ newInstance: true });
    await waitFor(aba('ingressos')).toBeVisible().withTimeout(30_000);
    await aba('ingressos').tap();
    // O bilhete fica fechado na lista; tocar abre o código (ADR 0058).
    await rotulo(/^Usar ingresso: .*/).tap();

    await verRotulo(/^QR do ingresso de Ana Participante\..*/);
    await verTexto('Funciona sem internet');
    await verTexto('Sem internet. Seu ingresso continua valendo.');
    await expect(element(by.text('Você ainda não tem ingresso.'))).not.toExist();
  });
});
