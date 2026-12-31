/** Davi trabalha na entrada: procura gente, confere documento, libera, perde a internet e envia depois. */
import { rede } from '../apoio';
import { abrir, acao, entrar, escrever, existe, naoVer, permitirCamera, marcar, tocar, ver } from './apoio';

const CORRIDA = 'corrida-da-serra-2027';
const SOBRENOMES = ['silva', 'lima', 'costa', 'rocha', 'melo', 'maia', 'dias', 'gomes', 'torres', 'viana', 'pinheiro', 'ramos', 'sousa', 'barros', 'freitas'];

export async function comecar(): Promise<void> {
  if (!(await acao('entrar', () => entrar('portaria@exemplo.invalid')))) await acao('entrar de novo', () => entrar('portaria@exemplo.invalid'));
  permitirCamera();
}

/** Escolhe alguém que ainda não entrou, para cada liberação ser de verdade. */
const novaPessoa = /^[^,]+, Entrada$/;
async function acharQuemFalta(rotulo: string, volta: number): Promise<void> {
  for (let tentativa = 0; tentativa < 5; tentativa += 1) {
    await escrever(rotulo, SOBRENOMES[(volta * 3 + tentativa) % SOBRENOMES.length] ?? 'silva');
    if (await ver(novaPessoa, 4_000).then(() => true, () => false)) return marcar(novaPessoa);
  }
  throw new Error('ninguém por entrar nas buscas');
}
async function liberar(volta: number): Promise<void> {
  await tocar('Buscar pelo nome'); await acharQuemFalta('Nome do participante', volta);
  await tocar('Fazer check-in manual'); await ver('Confira um documento com foto antes do check-in manual.');
  await marcar('Conferi um documento com foto'); await tocar('Fazer check-in manual'); await ver('Pode entrar'); await tocar('Voltar ao início');
}

export async function dia(volta: number): Promise<void> {
  await acao('ver minhas áreas', async () => { await abrir('areas'); await ver('Eventos em que você trabalha', 30_000); });
  await acao('ver as entradas do dia', async () => { await abrir('hoje/ceramica-para-todas-as-maos?leitor=1'); await ver('Pontos de leitura'); await tocar('Atualizar'); await ver('Usar este celular como leitor'); });
  await acao('abrir a lista do portão', async () => { await abrir('credenciamento'); await ver('Buscar pelo nome', 40_000); await escrever('Portão', `Portão ${volta % 3 + 1}`); await tocar('Atualizar a lista'); });
  await acao('liberar alguém à mão', async () => { await abrir('credenciamento'); await liberar(volta); });
  await acao('liberar outra pessoa', async () => { await abrir('credenciamento'); await liberar(volta + 7); });
  await acao('avisar quem já entrou', async () => {
    await abrir('credenciamento'); await tocar('Buscar pelo nome'); await escrever('Nome do participante', SOBRENOMES[volta * 3 % SOBRENOMES.length] ?? 'silva');
    const jaEntrou = /^[^,]+, Entrada, já entrou.*/; await marcar(jaEntrou); await marcar('Conferi um documento com foto'); await tocar('Fazer check-in manual'); await ver(/^Já entrou.*/);
  });
  await acao('liberar sem internet e enviar depois', async () => {
    await abrir('credenciamento'); await ver('Buscar pelo nome');
    try { rede(false); await liberar(volta + 3); await ver(/.*(fila|enviar|sem internet).*/i); } finally { rede(true); }
    await tocar('Atualizar a lista'); await ver('Buscar pelo nome');
  });
  await acao('abrir a câmera do leitor', async () => { await abrir('credenciamento'); await tocar('Ler QR'); await ver('Aponte para o QR'); await tocar('Voltar'); });
  await acao('ler por ponto de entrada', async () => {
    await abrir(`leitor/${CORRIDA}`); await marcar(/^Entrada lateral.*/); await tocar('Buscar pelo nome'); await escrever('Nome da pessoa', SOBRENOMES[(volta * 5) % SOBRENOMES.length] ?? 'lima');
    await marcar(/^[^,]+, (Participante|Congressista|Entrada).*/); await marcar('Conferi um documento com foto'); await tocar('Liberar à mão'); await ver('Voltar ao início');
  });
  await acao('painel do organizador fechado', async () => { await abrir(`conduzir/${CORRIDA}`); await ver('Só a administração do evento abre esta parte'); await naoVer('Avisar quem vai'); });
  await acao('trocar a capa é negado', async () => { await abrir(`capa/${CORRIDA}`); await ver('Só a administração do evento troca a foto.'); if (await existe('Salvar a foto')) throw new Error('portaria pôde trocar a foto'); });
}
