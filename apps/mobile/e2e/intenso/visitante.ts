/** Quem chega pela primeira vez: olha sem conta, cria a conta, pega ingresso, desiste, espera vaga e paga. */
import { device } from 'detox';
import { rede } from '../apoio';
import { abrir, acao, aoTopo, CODIGO, entrar, escrever, existe, irParaAba, marcar, naoVer, pausa, sair, tocar, ver } from './apoio';

const CORRIDA = 'corrida-da-serra-2027';
const email = `novata-${Date.now().toString(36)}@exemplo.invalid`;

export async function comecar(): Promise<void> {
  await acao('passar pelas boas-vindas', async () => {
    await tocar('Começar', 40_000);
    await ver('Como você prefere ver'); await tocar('Continuar');
    await ver('Movimento e vibração'); await tocar('Continuar');
    await ver('O que te interessa'); await tocar('Com Libras'); await tocar('Esporte'); await tocar('Continuar');
    await ver('O que o app pede, e por quê'); await tocar('Continuar');
    await ver('Tudo pronto'); await tocar('Explorar eventos');
    await ver('Para você', 40_000);
  });
  await acao('abrir evento sem conta', async () => { await abrir(`evento/${CORRIDA}`); await ver('Corrida da Serra 2027'); await ver('Quem organiza'); });
  await acao('salvar sem conta pede para entrar', async () => { await abrir('evento/cidades-para-todos-2027'); await tocar('Salvar'); await ver('Qual é o seu e-mail?'); });
  await acao('tela da portaria fechada sem conta', async () => { await abrir('credenciamento'); await naoVer('Ler QR'); });
  await acao('recusar e-mail e código errados', async () => {
    await device.launchApp({ newInstance: true });
    if (await existe('Já tenho conta')) await tocar('Já tenho conta');
    await escrever('E-mail', 'sem-arroba'); await tocar('Receber código'); await ver('Qual é o seu e-mail?');
    await escrever('E-mail', email); await tocar('Receber código');
    await escrever('Código de 6 números', CODIGO === '000000' ? '111111' : '000000'); await tocar('Entrar');
    await ver(/^Código inválido.*/);
    await tocar('Voltar e trocar o e-mail'); await ver('Qual é o seu e-mail?');
  });
  if (!(await acao('criar a conta', () => entrar(email, 'Bia Novata')))) await acao('criar a conta de novo', () => entrar(email));
}

const pegarIngresso = async (): Promise<void> => {
  await abrir(`evento/${CORRIDA}`); await tocar(/^Quero ir.*/);
  await ver('Escolha o ingresso'); await tocar('Continuar');
  await ver('O que ajuda você?'); await marcar('Intérprete de Libras'); await tocar('Garantir meu ingresso');
  await ver(/.*você vai!$/, 40_000); await tocar('Ver meu ingresso'); await ver('Funciona sem internet');
};

export async function dia(volta: number): Promise<void> {
  await acao('buscar sem acento e filtrar', async () => {
    await irParaAba('eventos'); await aoTopo(); await escrever('Buscar eventos', 'inclusao'); await ver(/^Feira Nordeste de Inclusão.*/);
    await escrever('Buscar eventos', 'zzzz'); await ver(/^(Nenhum|Nada).*/); await escrever('Buscar eventos', '');
    await tocar('Com Libras'); await tocar('Com Libras');
  });
  await acao('pegar ingresso de graça', pegarIngresso);
  await acao('ver o ingresso sem internet', async () => {
    try {
      rede(false); await device.launchApp({ newInstance: true }); await irParaAba('ingressos');
      await ver('Funciona sem internet', 40_000); await aoTopo(); await ver(/^Sem internet\..*/);
    } finally { rede(true); await pausa(8_000); }
  });
  await acao('devolver o ingresso', async () => { await abrir(`desistir/${CORRIDA}`); await tocar('Devolver o ingresso'); await ver('A sua vaga vai para outra pessoa'); await tocar('Concluir'); });
  await acao('entrar e sair da lista de espera', async () => {
    await abrir('evento/ferias-no-museu-2027'); await tocar('Entrar na lista de espera'); await ver('Você está na lista de espera');
    await tocar('Sair da lista'); await ver('Entrar na lista de espera');
  });
  await acao('salvar e tirar dos salvos', async () => {
    await abrir('evento/arraia-do-quintal-2026'); await tocar('Salvar'); await abrir('salvos'); await ver(/^Arraiá do Quintal 2026.*/);
    await abrir('evento/arraia-do-quintal-2026'); await tocar('Salvar');
  });
  await acao('evento que já passou não oferece ingresso', async () => { await abrir('evento/feira-feito-a-mao-2026'); await ver('Feira Feito à Mão 2026'); await naoVer(/^Quero ir.*/); });
  await acao('evento cancelado avisa o motivo', async () => { await abrir('evento/luau-acessivel-2026'); await ver('Este evento foi cancelado'); await naoVer(/^Quero ir.*/); });
  await acao('evento que não existe', async () => { await abrir('evento/nao-existe'); await ver('Evento indisponível'); });
  await acao('rascunho dos outros não aparece', async () => { await abrir('evento/arraia-do-quintal-2027'); await naoVer(/^Quero ir.*/); await ver('Evento indisponível'); });
  if (volta === 1) {
    await acao('pagar meia: motivo, cartão recusado e aprovado', async () => {
      await abrir('evento/cidades-para-todos-2027'); await tocar(/^Quero ir.*/); await ver('Escolha o ingresso');
      await marcar(/^Meia-entrada.*/); await tocar('Continuar'); await ver('Escolha o ingresso');
      await marcar('Estudante'); await tocar('Continuar'); await ver('O que ajuda você?'); await tocar('Continuar');
      await ver('Pagamento'); await marcar('Cartão de crédito');
      await escrever('Número do cartão', '4000 0000 0000 0002'); await tocar(/^Pagar.*/); await ver(/.*recusad.*/i);
      await escrever('Número do cartão', '4242 4242 4242 4242'); await tocar(/^Pagar.*/); await ver(/.*você vai!$/, 40_000);
    });
  }
  if (volta % 8 === 3) await acao('sair e entrar de novo', async () => { await sair(); await entrar(email); });
}
