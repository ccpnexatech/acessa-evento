/** Marina já tem 15 ingressos: lê avisos, opina, denuncia, favorita, ajusta o app e tenta abrir o que não é dela. */
import { abrir, acao, aoTopo, entrar, escrever, existe, irParaAba, marcar, naoVer, tocar, ver } from './apoio';

const MAES = 'encontro-de-maes-atipicas-2027';
export async function comecar(): Promise<void> {
  if (!(await acao('entrar', () => entrar('participa@exemplo.invalid')))) await acao('entrar de novo', () => entrar('participa@exemplo.invalid'));
}

export async function dia(volta: number): Promise<void> {
  await acao('o ingresso aberto é o do próximo evento', async () => { await irParaAba('ingressos'); await aoTopo(); await ver('Hoje', 8_000); await ver(/^Usar ingresso: Cerâmica para Todas as Mãos.*/); });
  await acao('abrir e fechar um ingresso', async () => { await irParaAba('ingressos'); await aoTopo(); await tocar(/^Usar ingresso: Encontro de Mães Atípicas.*/); await ver('O ingresso já vale para o novo dia.'); await tocar('Fechar o ingresso'); await ver('Ingressos'); });
  await acao('ler os avisos', async () => { await irParaAba('perfil'); await tocar('Avisos'); await ver(/.*Foi cancelado.*/); });
  await acao('favoritar e tirar', async () => { await abrir('programacao'); await tocar(/^Pôr .* na minha agenda$/); await tocar(/^Pôr .* na minha agenda$/); });
  await acao('abrir uma atividade', async () => { await abrir('programacao'); await tocar('Pessoas'); await tocar('Programação'); await ver(/^Pôr .* na minha agenda$/); });
  await acao('contar como foi', async () => {
    await abrir('opiniao/mostra-curta-o-sertao-2026'); await tocar('Enviar'); await ver('Escolha como foi.');
    await marcar(volta % 2 ? 'Muito bom' : 'Bom'); await escrever('Quer contar mais? (opcional)', `Sessão relaxada foi ótima. Volta ${volta}.`); await tocar('Enviar'); await ver('Obrigado');
    await tocar('Concluir');
  });
  if (volta <= 2) await acao('denunciar um evento', async () => {
    await abrir('denunciar/cidades-para-todos-2027'); await tocar('Mandar a denúncia'); await ver('Escolha o que está errado.');
    await marcar('O preço está errado'); await tocar('Mandar a denúncia'); await ver('Recebemos'); await tocar('Voltar para o evento');
  });
  await acao('devolver e pegar de novo no evento adiado', async () => {
    await abrir(`desistir/${MAES}`); await tocar('Devolver o ingresso'); await ver('Tudo certo'); await tocar('Voltar');
    await abrir(`evento/${MAES}`); await ver('Mudou de dia'); await tocar(/^Quero ir.*/); await ver('Qual ingresso?'); await tocar('Continuar');
    await marcar('Acesso sem degraus'); await tocar('Garantir meu ingresso'); await ver(/.*você vai!$/, 40_000);
  });
  await acao('chamar a equipe no dia', async () => {
    await abrir('ajuda'); await tocar('Chamar a equipe'); await tocar('Chamar'); await ver('Escolha um lugar.'); await marcar('Auditório'); await tocar('Chamar');
    await ver(/^(A equipe já sabe|.* vai até você)$/); await tocar('Não preciso mais'); await ver('Precisa de ajuda agora?');
  });
  await acao('mandar mensagem para a equipe', async () => { await abrir('ajuda'); await tocar('Mandar mensagem'); await escrever('Mensagem', `Onde tem água? ${volta}`); await tocar('Mandar'); await ver(new RegExp(`.*Onde tem água\\? ${volta}$`)); await tocar('Voltar'); });
  await acao('escolher os avisos', async () => { await abrir('escolher-avisos'); await marcar('Novos eventos'); await marcar('Novos eventos'); await tocar('Voltar'); });
  await acao('usar o assistente', async () => { await abrir('assistente'); await ver('A organização ainda não publicou o assistente deste evento.'); });
  await acao('ligar o alto contraste', async () => { await abrir('letra-e-contraste'); await marcar('Contraste alto'); await irParaAba('eventos'); await ver('Eventos'); });
  await acao('voltar o contraste do celular', async () => { await abrir('letra-e-contraste'); await marcar('Contraste alto'); });
  await acao('ler termos e privacidade', async () => { await irParaAba('perfil'); await tocar('Termos e privacidade'); await tocar('Privacidade'); await tocar('Voltar'); });
  await acao('abrir excluir conta e desistir', async () => { await abrir('seus-dados'); await tocar('Excluir a conta'); await tocar('Manter a conta'); await ver('Excluir a conta'); });
  await acao('painel do organizador fechado', async () => { await abrir('conduzir/corrida-da-serra-2027'); await ver('Não deu para abrir o evento'); await naoVer('Quem vai'); });
  await acao('leitor da portaria fechado', async () => { await abrir('leitor/corrida-da-serra-2027'); await ver('Baixar a lista'); if (await existe('Procurar pelo nome')) throw new Error('participante abriu o leitor'); });
  await acao('credenciamento fechado', async () => { await abrir('credenciamento'); await ver('Baixar a lista'); await naoVer('Procurar pelo nome'); });
}
