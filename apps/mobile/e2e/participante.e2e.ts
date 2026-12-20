/**
 * Jornada do participante, ponta a ponta, no app nativo com a API e o banco reais:
 *   features/01 (acesso) → features/02 (inscrição) → features/04 (ingresso sem internet).
 * Os testes rodam em ordem e dependem um do outro: é uma pessoa usando o app.
 */
import { by, device, element, expect, waitFor } from 'detox';
import { abrirAppNovo, aba, campo, controle, emailNovo, entrarComoNovo, rede, rotulo, soAndroid, tocar, verRotulo, verTexto } from './apoio';

const EVENTO = 'Simulação Acessa Evento';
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
    await expect(aba('ingresso')).toBeVisible();
  });

  it('se inscreve pedindo intérprete de Libras e recebe o ingresso', async () => {
    await aba('ingresso').tap();
    await verTexto('Você ainda não tem ingresso.');
    await tocar('Ver eventos');

    await verTexto('Eventos');
    // A vitrine tem vários eventos: a busca (sem acento) traz o da simulação para o topo.
    await campo('Buscar eventos').replaceText('simulacao');
    // No iPhone o teclado cobre o cartão logo abaixo dos filtros; no Android a tela encolhe sozinha.
    if (device.getPlatform() === 'ios') await campo('Buscar eventos').tapReturnKey();
    await waitFor(rotulo(new RegExp(`^${EVENTO}\\..*`))).toBeVisible().withTimeout(20_000);
    await rotulo(new RegExp(`^${EVENTO}\\..*`)).tap();
    await tocar('Inscrever-se');

    await verTexto('Escolha o ingresso');
    await controle(/^Cortesia, .*/).tap();
    await tocar('Continuar');

    await verTexto('Precisa de algum recurso?');
    await controle('Intérprete de Libras').tap();
    await tocar('Continuar');

    await verTexto('Pagamento');
    await verTexto('Ambiente de teste. Nenhum dinheiro é cobrado.');
    await tocar('Gerar código Pix');

    await verTexto(`Inscrição confirmada: ${EVENTO}`, 30_000);
    await tocar('Ver meu ingresso');
    await verRotulo(/^QR do ingresso de Ana Participante\..*/);
    await verTexto('Disponível sem internet');
  });

  // Android only: o simulador do iOS não corta a rede por comando (ADR 0032, seção iOS).
  soAndroid('mostra o ingresso sem internet, depois de fechar e abrir o app', async () => {
    rede(false);
    await device.launchApp({ newInstance: true });
    await waitFor(aba('ingresso')).toBeVisible().withTimeout(30_000);
    await aba('ingresso').tap();

    await verRotulo(/^QR do ingresso de Ana Participante\..*/);
    await verTexto('Disponível sem internet');
    await verTexto('Sem internet. Seu ingresso continua valendo.');
    await expect(element(by.text('Você ainda não tem ingresso.'))).not.toExist();
  });
});
