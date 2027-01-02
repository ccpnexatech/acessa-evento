/** Davi trabalha na entrada: procura gente, confere documento, libera, perde a internet e envia depois. */
import { rede } from '../apoio';
import { abrir, acao, entrar, escrever, existe, naoVer, pausa, permitirCamera, marcar, tocar, ver } from './apoio';

const CORRIDA = 'corrida-da-serra-2027';
const NOMES = ['santos', 'oliveira', 'carvalho', 'almeida', 'pereira', 'alves', 'ribeiro', 'nunes', 'barbosa', 'macedo', 'maria', 'araujo', 'moreira', 'teixeira', 'fernandes', 'ana', 'silva', 'bruno', 'lima', 'carlos', 'costa', 'daniela', 'rocha', 'elisa', 'melo', 'felipe', 'maia', 'gabriela', 'dias', 'hugo', 'gomes', 'ivan', 'torres', 'jose', 'viana', 'karine', 'pinheiro', 'leandro', 'ramos', 'marcos', 'sousa', 'natalia', 'barros', 'paulo', 'freitas', 'renata', 'alencar', 'samuel', 'brito', 'tiago', 'cruz', 'vicente', 'leite', 'wesley', 'moura'];

export async function comecar(): Promise<void> {
  if (!(await acao('entrar', () => entrar('portaria@exemplo.invalid')))) await acao('entrar de novo', () => entrar('portaria@exemplo.invalid'));
  permitirCamera();
}

const porEntrar = /^[^,]+, Entrada$/;
const jaDentro = /^[^,]+, Entrada, já entrou.*/;
/** Escolhe na busca alguém na situação pedida, para cada liberação ser de verdade. */
async function escolher(quem: RegExp, partida: number): Promise<void> {
  await tocar('Procurar pelo nome');
  for (let tentativa = 0; tentativa < NOMES.length; tentativa += 1) {
    await escrever('Nome da pessoa', NOMES[(partida + tentativa) % NOMES.length] ?? 'silva');
    if (await ver(quem, 2_500).then(() => true, () => false)) return marcar(quem);
  }
  throw new Error('ninguém nessa situação em nenhuma busca');
}
async function abrirPortao(): Promise<void> {
  await abrir('credenciamento');
  if (await existe('Próximo')) await tocar('Próximo');
  await ver('Procurar pelo nome', 40_000);
}
async function liberar(volta: number): Promise<void> {
  await escolher(porEntrar, volta * 5);
  await tocar('Fazer check-in manual'); await ver('Confira um documento com foto antes do check-in manual.');
  await marcar('Conferi um documento com foto'); await tocar('Fazer check-in manual'); await ver('Pode entrar'); await tocar('Próximo');
}

export async function dia(volta: number): Promise<void> {
  await acao('ver minhas áreas', async () => { await abrir('areas'); await ver(/^Chegou o dia: .*/, 30_000); });
  await acao('ver as entradas do dia', async () => { await abrir('hoje/ceramica-para-todas-as-maos?leitor=1'); await ver('Pontos de leitura'); await tocar('Atualizar'); await ver('Usar este celular como leitor'); });
  await acao('abrir a lista do portão', async () => { await abrirPortao(); await tocar(/^Portão.*entr.*/); await escrever('Portão', `Portão ${volta % 3 + 1}`); await tocar('Atualizar a lista'); await tocar('Abrir a câmera'); });
  await acao('liberar alguém à mão', async () => { await abrirPortao(); await liberar(volta); });
  await acao('liberar outra pessoa', async () => { await abrirPortao(); await liberar(volta + 7); });
  await acao('avisar quem já entrou', async () => {
    await abrirPortao(); await escolher(jaDentro, volta * 5); await marcar('Conferi um documento com foto'); await tocar('Fazer check-in manual'); await ver(/^Já entrou.*/); await tocar('Próximo');
  });
  await acao('liberar sem internet e enviar depois', async () => {
    await abrirPortao();
    try { rede(false); await liberar(volta + 3); await ver(/.*(fila|enviar|sem internet).*/i); } finally { rede(true); await pausa(8_000); }
    await tocar(/^Portão.*entr.*/); await tocar('Atualizar a lista'); await tocar('Abrir a câmera'); await ver('Procurar pelo nome');
  });
  await acao('abrir a câmera do leitor', async () => { await abrirPortao(); await tocar('Acender a luz'); await tocar('Apagar a luz'); });
  await acao('ler por ponto de entrada', async () => {
    await abrir(`leitor/${CORRIDA}`); if (await existe('Próximo')) await tocar('Próximo'); if (await existe('Em que ponto este celular está?')) { await marcar(/^Entrada lateral.*/); await tocar('Abrir a câmera'); } await tocar('Procurar pelo nome'); await escrever('Nome da pessoa', NOMES[(volta * 5) % NOMES.length] ?? 'lima');
    await marcar(/^[^,]+, (Participante|Congressista|Entrada).*/); await marcar('Conferi um documento com foto'); await tocar('Liberar à mão'); await tocar('Próximo');
  });
  await acao('responder quem chamou', async () => {
    await abrir('leitor/ceramica-para-todas-as-maos'); if (await existe('Em que ponto este celular está?')) { await marcar(/^Entrada principal.*/); await tocar('Abrir a câmera'); }
    await tocar(/^Chamados.*/); await ver(/^(Responder|Eu vou|Ninguém esperando)$/); if (await existe('Responder')) { await tocar('Responder'); await escrever('Mensagem', 'No balcão da entrada.'); await tocar('Mandar'); await tocar('Voltar'); }
    await ver('Chamados');
  });
  await acao('painel do organizador fechado', async () => { await abrir(`conduzir/${CORRIDA}`); await ver('Só a administração do evento abre esta parte'); await naoVer('Ver os números'); });
  await acao('trocar a capa é negado', async () => { await abrir(`capa/${CORRIDA}`); await ver('Só a administração do evento abre esta parte'); await naoVer('Usar esta foto'); });
}
