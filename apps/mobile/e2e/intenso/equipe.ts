/** Lia cuida da programação e dos avisos: faz o que o papel dela permite e insiste no que ele não permite. */
import { abrir, acao, CODIGO, entrar, esperarRecusa, irParaAba, naoVer, pedir, tocar, ver } from './apoio';

const CORRIDA = 'corrida-da-serra-2027';
const evento = `/organizador/eventos/${CORRIDA}`;
let token = '';

export async function comecar(): Promise<void> {
  if (!(await acao('entrar', () => entrar('equipe@exemplo.invalid')))) await acao('entrar de novo', () => entrar('equipe@exemplo.invalid'));
  await acao('abrir uma segunda sessão', async () => {
    await pedir('POST', '/acesso/codigo', undefined, { email: 'equipe@exemplo.invalid' });
    const { status, dados } = await pedir('POST', '/acesso/entrar', undefined, { email: 'equipe@exemplo.invalid', codigo: CODIGO });
    token = String(dados['token'] ?? dados['sessao'] ?? '');
    if (!token) throw new Error(`sem sessão: ${status}, campos ${Object.keys(dados).join(',')}`);
  });
}

const permitido = async (metodo: string, caminho: string, corpo?: unknown): Promise<Record<string, unknown>> => {
  const { status, dados } = await pedir(metodo, caminho, token, corpo);
  if (status >= 300) throw new Error(`${metodo} ${caminho} respondeu ${status}: ${JSON.stringify(dados).slice(0, 200)}`);
  return dados;
};

export async function dia(volta: number): Promise<void> {
  await acao('ver minhas áreas', async () => { await abrir('areas'); await ver('Eventos em que você trabalha', 30_000); await ver('Chegou o dia: Corrida da Serra 2027', 60_000); });
  await acao('ver as entradas do dia', async () => { await abrir(`hoje/${CORRIDA}`); await ver('Chegou o dia'); await tocar('Atualizar'); await naoVer('Usar este celular como leitor'); });
  await acao('criar, mudar e apagar atividade', async () => {
    const atividade = { titulo: `Roda de aquecimento ${volta}`, inicio: '2027-05-23T08:30:00.000Z', fim: '2027-05-23T09:00:00.000Z', publicada: true };
    const { id } = await permitido('POST', `${evento}/atividades`, atividade);
    await permitido('PATCH', `${evento}/atividades/${String(id)}`, { titulo: `Roda de alongamento ${volta}` });
    await permitido('DELETE', `${evento}/atividades/${String(id)}`);
  });
  await acao('mandar um aviso', async () => { await permitido('POST', `${evento}/avisos`, { titulo: `Dica de treino ${volta}`, corpo: 'Comece devagar e beba água.', urgente: false }); });
  await acao('servidor nega o que o papel não permite', async () => {
    await esperarRecusa('GET', `${evento}/pessoas`, token);
    await esperarRecusa('POST', `${evento}/cancelar`, token, { motivo: 'Tentativa sem permissão' });
    await esperarRecusa('POST', `${evento}/adiar`, token, { inicio: '2027-06-01', fim: '2027-06-01', motivo: 'Tentativa sem permissão' });
    await esperarRecusa('PATCH', evento, token, { nome: 'Nome trocado' });
    await esperarRecusa('GET', `/credenciamento/${CORRIDA}/pacote`, token);
    await esperarRecusa('GET', '/organizador/eventos/cocal-2026', token);
  });
  await acao('servidor nega quem não entrou', async () => {
    for (const caminho of ['/ingressos', '/conta/exportacao', '/avisos', `${evento}/pessoas`, `/credenciamento/${CORRIDA}/pacote`]) await esperarRecusa('GET', caminho);
    await esperarRecusa('GET', '/ingressos', 'sessao-inventada');
  });
  await acao('painel do organizador fechado', async () => { await abrir(`conduzir/${CORRIDA}`); await ver('Só a administração do evento abre esta parte'); await naoVer('Avisar quem vai'); });
  await acao('trocar a capa é negado', async () => { await abrir(`capa/${CORRIDA}`); await ver('Só a administração do evento troca a foto.'); });
  await acao('leitor da portaria fechado', async () => { await abrir(`leitor/${CORRIDA}`); await ver('Baixar a lista'); await naoVer('Ler QR'); });
  await acao('meus eventos vazio', async () => { await abrir('meus-eventos'); await ver('Você ainda não criou eventos'); await tocar('Voltar'); });
  await acao('folhear a vitrine', async () => { await irParaAba('eventos'); await tocar('Congressos'); await ver(/^Fórum Cidades para Todos.*/); await tocar('Congressos'); });
}
