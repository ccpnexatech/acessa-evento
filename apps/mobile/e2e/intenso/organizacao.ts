/** Rita é dona dos eventos: cria, abre, avisa, muda o dia, cancela e acompanha os números enquanto os outros usam. */
import { abrir, acao, aoTopo, confirmar, entrar, escrever, marcar, naoVer, tocar, ver } from './apoio';

const CORRIDA = 'corrida-da-serra-2027';
export async function comecar(): Promise<void> {
  if (!(await acao('entrar', () => entrar('organiza@exemplo.invalid')))) await acao('entrar de novo', () => entrar('organiza@exemplo.invalid'));
}

export async function dia(volta: number): Promise<void> {
  const nome = `Sarau de Teste ${volta}-${Date.now().toString(36).slice(-4)}`;
  await acao('ver meus eventos nas três abas', async () => {
    await abrir('meus-eventos'); await ver(/^Férias no Museu.*/, 40_000); await aoTopo(); await tocar('Rascunhos'); await ver(/^Arraiá do Quintal 2027.*/);
    await aoTopo(); await tocar('Já foram'); await ver(/^(Luau Acessível|Semana do Livro|Corrida da Serra).*/); await aoTopo(); await tocar('Abertos');
  });
  await acao('acompanhar os números', async () => { await abrir(`conduzir/${CORRIDA}`); await ver('Quem vai', 30_000); await tocar('Números'); await ver(/^205 .*/); await tocar('Voltar'); });
  await acao('números de um evento que já foi', async () => { await abrir('conduzir/mare-dev-2026/numeros'); await ver('O que acharam', 40_000); });
  await acao('procurar uma pessoa e reenviar o ingresso', async () => {
    await abrir(`conduzir/${CORRIDA}/pessoas`); await escrever('Buscar pessoa', 'maria'); await tocar(/^Maria .*, Entrada.*/); await tocar('Mandar o ingresso de novo'); await ver('E-mail enviado');
  });
  await acao('criar um evento pela lista do que falta', async () => {
    await abrir('organizar'); await ver('Nome do evento'); await tocar('Criar'); await escrever('Nome do evento', nome); await marcar('Festa ou show'); await tocar('Criar');
    await tocar(/^Dia e hora.*/); await escrever('Dia', '10/04/2027'); await escrever('Abre às', '19h'); await tocar('Pronto');
    await tocar(/^Lugar.*/); await escrever('Lugar', 'Casa da Vila, Fortaleza'); await tocar('Com Libras'); await tocar('Pronto');
    await tocar('Continuar'); await escrever('Vagas', '40'); await marcar(/^Coletivo Maré Alta.*/); await tocar('Criar evento'); await ver(nome, 40_000); await ver('Abrir inscrições');
  });
  await acao('abrir as inscrições', async () => { await tocar('Abrir inscrições'); await ver('As inscrições estão abertas'); });
  await acao('montar a programação', async () => {
    await tocar('O que o evento precisa'); await escrever('Buscar', 'programacao'); await tocar('Programação'); await tocar('Nova atividade'); await tocar('Salvar'); await ver('Falta preencher.');
    await escrever('Nome da atividade', 'Microfone aberto'); await escrever('Começa', '10/04/2027 19:00'); await escrever('Termina', '10/04/2027 21:00'); await tocar('Salvar'); await ver('Microfone aberto');
  });
  await acao('mudar o dia e avisar', async () => {
    await abrir('meus-eventos'); await aoTopo(); await tocar('Abertos'); await tocar(new RegExp(`^${nome}.*`), 60_000); await tocar('Mudar o dia ou cancelar');
    await escrever('Novo dia', '17/04/2027'); await escrever('Motivo', 'Choque com outro evento'); await tocar('Adiar o evento'); await ver('Adiar o evento?');
    await confirmar('Adiar o evento'); await ver('Todo mundo foi avisado'); await tocar('Concluir');
  });
  await acao('cancelar o evento criado', async () => {
    await abrir('meus-eventos'); await aoTopo(); await tocar('Abertos'); await tocar(new RegExp(`^${nome}.*`), 60_000); await tocar('Mudar o dia ou cancelar');
    await marcar('Cancelar'); await escrever('Motivo', 'Fim do teste'); await tocar('Cancelar o evento'); await ver('Cancelar o evento?');
    await confirmar('Cancelar o evento'); await ver('Todo mundo foi avisado'); await tocar('Concluir');
  });
  await acao('mandar aviso para quem vai', async () => {
    await abrir(`conduzir/${CORRIDA}/avisos`); await marcar('Outro'); await escrever('Assunto', `Treino aberto ${volta}`); await escrever('Recado', 'Sábado, às 6h, na praça. Todo mundo no mesmo ritmo.'); await tocar(/^Avisar \d+ pessoas$/); await ver('Aviso enviado'); await tocar('Concluir');
  });
  await acao('mudar vagas para menos do que já tem', async () => {
    await abrir(`conduzir/${CORRIDA}/vagas`); await tocar('Entrada'); await escrever('Vagas', '10'); await tocar('Salvar'); await ver('Já tem mais gente confirmada do que isso. Use um número maior.', 8_000); await naoVer('Criar outro tipo de entrada');
  });
  await acao('evento de outra organização fechado', async () => { await abrir('conduzir/cocal-2026'); await ver(/^(Não deu para abrir o evento|Só a administração.*)/); });
}
