/** Marina já tem 15 ingressos: lê avisos, opina, denuncia, favorita, ajusta o app e tenta abrir o que não é dela. */
import { abrir, acao, aoTopo, entrar, escrever, existe, irParaAba, marcar, naoVer, tocar, ver } from './apoio';

const MAES = 'encontro-de-maes-atipicas-2027';
export async function comecar(): Promise<void> {
  if (!(await acao('entrar', () => entrar('participa@exemplo.invalid')))) await acao('entrar de novo', () => entrar('participa@exemplo.invalid'));
}

export async function dia(volta: number): Promise<void> {
  await acao('o ingresso aberto é o do próximo evento', async () => { await irParaAba('ingressos'); await aoTopo(); await ver('28 de dezembro de 2026 a 8 de janeiro de 2027, Ateliê da Beira, Fortaleza', 8_000); });
  await acao('trocar de ingresso nas abas', async () => { await irParaAba('ingressos'); await aoTopo(); await tocar('Encontro de Mães Atípicas'); await ver('O ingresso já vale para o novo dia.'); await aoTopo(); await tocar('Cerâmica para Todas as Mãos'); });
  await acao('ler os avisos', async () => { await irParaAba('hoje'); await tocar('Avisos'); await ver(/.*Foi cancelado.*/); });
  await acao('favoritar e tirar', async () => { await irParaAba('hoje'); await tocar(/^Favoritar Primeira prática$/); await tocar(/^Favoritar Primeira prática$/); });
  await acao('abrir uma atividade', async () => { await irParaAba('hoje'); await tocar('Prática em dupla'); await ver('Voltar para a agenda'); await tocar('Voltar para a agenda'); });
  await acao('contar como foi', async () => {
    await abrir('opiniao/mostra-curta-o-sertao-2026'); await tocar('Enviar'); await ver('Escolha como foi.');
    await marcar(volta % 2 ? 'Muito bom' : 'Bom'); await escrever('Quer contar mais? (opcional)', `Sessão relaxada foi ótima. Volta ${volta}.`); await tocar('Enviar'); await ver('Obrigado');
    await tocar('Concluir');
  });
  if (volta <= 2) await acao('denunciar um evento', async () => {
    await abrir('denunciar/cidades-para-todos-2027'); await tocar('Enviar'); await ver('Escolha o que está errado.');
    await marcar('O preço não é esse'); await tocar('Enviar'); await ver('Obrigado por contar'); await tocar('Voltar para o evento');
  });
  await acao('devolver e pegar de novo no evento adiado', async () => {
    await abrir(`desistir/${MAES}`); await tocar('Devolver o ingresso'); await ver('A sua vaga vai para outra pessoa'); await tocar('Concluir');
    await abrir(`evento/${MAES}`); await ver('Mudou de dia'); await tocar(/^Quero ir.*/); await ver('Escolha o ingresso'); await tocar('Continuar');
    await marcar('Acesso sem degraus'); await tocar('Garantir meu ingresso'); await ver(/.*você vai!$/, 40_000);
  });
  await acao('usar o assistente', async () => { await abrir('assistente'); await ver('A organização ainda não publicou o assistente deste evento.'); });
  await acao('ligar o alto contraste', async () => { await irParaAba('perfil'); await marcar('Sempre ligado'); await irParaAba('eventos'); await ver('Eventos'); });
  await acao('voltar o contraste do celular', async () => { await irParaAba('perfil'); await marcar('Como o sistema'); });
  await acao('ler termos e privacidade', async () => { await irParaAba('perfil'); await tocar('Termos de uso'); await tocar('Voltar'); await tocar('Política de privacidade'); await tocar('Voltar'); });
  await acao('abrir excluir conta e desistir', async () => { await irParaAba('perfil'); await tocar('Excluir minha conta'); await tocar('Cancelar'); await ver('Excluir minha conta'); });
  await acao('painel do organizador fechado', async () => { await abrir('conduzir/corrida-da-serra-2027'); await ver('Não deu para abrir o evento'); await naoVer('Quem vai'); });
  await acao('leitor da portaria fechado', async () => { await abrir('leitor/corrida-da-serra-2027'); await ver('Baixar a lista'); if (await existe('Ler QR')) throw new Error('participante abriu o leitor'); });
  await acao('credenciamento fechado', async () => { await abrir('credenciamento'); await ver('Baixar a lista'); await naoVer('Buscar pelo nome'); });
}
