/**
 * Textos do portão que mais de uma feature mostra: o nome de cada categoria
 * de credencial e o que a equipe faz por cada recurso de acessibilidade.
 */

/** O que a equipe faz por cada recurso pedido na inscrição. */
export const ORIENTACAO_RECURSO: Readonly<Record<string, { precisa: string; onde: string }>> = {
  libras: { precisa: 'Precisa de intérprete de Libras', onde: 'Indique os lugares reservados perto do intérprete, à esquerda do palco.' },
  legenda: { precisa: 'Pediu legenda ao vivo', onde: 'Mostre o QR da legenda no celular, no balcão de informações.' },
  audiodescricao: { precisa: 'Precisa de audiodescrição', onde: 'Entregue um fone de audiodescrição no balcão de acessibilidade.' },
  acesso_sem_degraus: { precisa: 'Precisa de acesso sem degraus', onde: 'Indique a rampa da entrada lateral e os lugares para cadeira de rodas.' },
  acompanhante: { precisa: 'Vem com acompanhante', onde: 'Libere a entrada da pessoa de apoio junto com este ingresso.' },
};

export const NOME_DA_CATEGORIA: Readonly<Record<string, string>> = {
  congressista: 'Congressista', palestrante: 'Palestrante', convidado: 'Convidado', expositor: 'Expositor', equipe: 'Equipe',
  alimentacao: 'Alimentação', entretenimento: 'Entretenimento', limpeza: 'Limpeza', seguranca: 'Segurança', montagem: 'Montagem', marketing: 'Marketing',
};


/** "312 já entraram", no alto da câmera. */
export const jaEntraram = (total: number): string => (total === 0 ? 'Ninguém entrou ainda' : total === 1 ? '1 já entrou' : `${total} já entraram`);

/** O que a pessoa precisa, nas linhas do resultado: o recurso e para onde levar. */
export const linhasDeAjuda = (recursos: readonly string[]) =>
  recursos.flatMap((recurso) => {
    const orientacao = ORIENTACAO_RECURSO[recurso];
    return orientacao ? [{ rotulo: 'Ajuda', valor: orientacao.precisa, dica: orientacao.onde }] : [];
  });
