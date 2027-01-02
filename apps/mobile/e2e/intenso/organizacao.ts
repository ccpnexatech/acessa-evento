/** Rita é dona dos eventos: cria, abre, avisa, muda o dia, cancela e acompanha os números enquanto os outros usam. */
import { abrir, acao, aoTopo, confirmar, entrar, escrever, marcar, rolar, tocar, ver } from './apoio';

const CORRIDA = 'corrida-da-serra-2027';
export async function comecar(): Promise<void> {
  if (!(await acao('entrar', () => entrar('organiza@exemplo.invalid')))) await acao('entrar de novo', () => entrar('organiza@exemplo.invalid'));
}

export async function dia(volta: number): Promise<void> {
  const nome = `Sarau de Teste ${volta}-${Date.now().toString(36).slice(-4)}`;
  await acao('ver meus eventos nas três abas', async () => {
    await abrir('meus-eventos'); await ver(/^Férias no Museu.*/, 40_000); await aoTopo(); await tocar('Rascunhos'); await ver(/^Arraiá do Quintal 2027.*/);
    await aoTopo(); await tocar('Já foram'); await ver(/^(Luau Acessível|Semana do Livro|Corrida da Serra|Sarau de Teste).*/); await aoTopo(); await tocar('Abertos');
  });
  await acao('acompanhar os números', async () => { await abrir(`conduzir/${CORRIDA}`); await tocar('Ver os números', 30_000); await ver(/^pessoas vão\..*/); await tocar('Voltar'); });
  await acao('números de um evento que já foi', async () => { await abrir('conduzir/mare-dev-2026/numeros'); await ver('O que acharam', 40_000); });
  await acao('procurar uma pessoa e reenviar o ingresso', async () => {
    await abrir(`conduzir/${CORRIDA}/pessoas`); await escrever('Procurar pessoa', 'maria'); await tocar(/^Maria .*Entrada.*/); await tocar('Mandar o ingresso de novo'); await ver('Ingresso mandado de novo');
  });
  await acao('criar um evento só com o nome', async () => {
    await abrir('organizar'); await ver('Qual é o nome do evento?'); await tocar('Criar'); await ver('Escreva o nome, com 3 letras ou mais.');
    await escrever('Nome do evento', nome); await marcar('Congresso'); await tocar('Criar'); await ver('Falta para abrir', 40_000);
  });
  await acao('dizer o dia, o lugar e os ingressos', async () => {
    await tocar(/^Dia e hora.*/); await marcar('abr'); await marcar(/^quinta, 1.{0,2} de abril.*/); await tocar('Pronto');
    await tocar(/^Lugar.*/); await escrever('Nome do lugar', 'Casa da Vila'); await escrever('Endereço', 'Rua das Flores, 10'); await tocar('Pronto');
    await tocar(/^Ingressos.*/); await escrever('Vagas', '40'); await tocar('Pronto');
    await tocar(/^Para todo mundo participar.*/); await marcar('Intérprete de Libras'); await tocar('Pronto');
  });
  await acao('abrir as inscrições', async () => { await tocar('Abrir inscrições'); await tocar('Abrir'); await ver('Ver os números', 40_000); });
  await acao('montar a programação colando um texto', async () => {
    await aoTopo(); await tocar('Colocar Programação'); await tocar(/^Programação, .*/); await tocar(/^Colar um texto.*/); await escrever('Texto da programação', '9h Abertura, Auditório\n10h às 11h Microfone aberto, Sala 1');
    await tocar('Ler o texto'); await ver('Achei 2 atividades'); await tocar('Colocar na programação'); await ver(/^Microfone aberto\..*/, 40_000);
  });
  await acao('mudar o dia e avisar', async () => {
    await abrir('meus-eventos'); await aoTopo(); await tocar('Abertos'); await ver(new RegExp(`^${nome}.*`), 60_000); await rolar('down', 160); await tocar(new RegExp(`^${nome}.*`)); await aoTopo(); await rolar('down', 260); await tocar('Cancelar ou adiar');
    await marcar('Adiar'); await marcar(/^\d+ .*de [a-z]+.*/); await tocar('Adiar o evento'); await tocar('Adiar e avisar'); await ver(/^Agora é em .*/); await tocar('Meus eventos');
  });
  await acao('cancelar o evento criado', async () => {
    await abrir('meus-eventos'); await aoTopo(); await tocar('Abertos'); await ver(new RegExp(`^${nome}.*`), 60_000); await rolar('down', 160); await tocar(new RegExp(`^${nome}.*`)); await aoTopo(); await rolar('down', 260); await tocar('Cancelar ou adiar');
    await marcar('Cancelar'); await marcar('Faltou apoio'); await tocar('Cancelar o evento'); await ver(/.*Não dá para reabrir este evento.*/);
    await confirmar('Cancelar o evento'); await ver('Evento cancelado'); await tocar('Meus eventos');
  });
  await acao('mandar aviso para quem vai', async () => {
    await abrir(`conduzir/${CORRIDA}/avisos`); await marcar('Outro'); await escrever('Escreva o aviso', `Treino aberto ${volta}: sábado, às 6h, na praça.`); await tocar(/^Avisar \d+ pessoas$/); await tocar('Enviar agora'); await ver('Aviso enviado');
  });
  await acao('evento de outra organização fechado', async () => { await abrir('conduzir/cocal-2026'); await ver(/^(Não deu para abrir o evento|Só a administração.*)/); });
}
