/** Nomes e descrições dos papéis, e o e-mail de convite para a equipe. */
import type { PapelEvento } from './equipe.ts';

/** O que cada papel permite, numa frase: é o texto que a tela de convite lê em voz alta. */
export const DESCRICAO_DOS_PAPEIS: Readonly<Record<PapelEvento, string>> = {
  admin: 'Pode tudo neste evento, inclusive montar a equipe.',
  conteudo: 'Cuida da programação, das salas e dos palestrantes.',
  credenciamento: 'Lê os QR na entrada e confere meia-entrada.',
  financeiro: 'Vê pedidos, cuida dos ingressos e dos contratos.',
  comercial: 'Cuida da feira, dos expositores e dos contratos.',
  comunicacao: 'Publica avisos para os participantes.',
  operacao: 'Monta zonas, pontos de leitura e credenciais.',
  acessibilidade: 'Acompanha os pedidos e os recursos de acessibilidade.',
};

export const NOMES_DOS_PAPEIS: Readonly<Record<string, string>> = {
  dono: 'Dono', admin: 'Administração', conteudo: 'Conteúdo', credenciamento: 'Credenciamento', financeiro: 'Financeiro',
  comercial: 'Comercial', comunicacao: 'Comunicação', operacao: 'Operação', acessibilidade: 'Acessibilidade',
  responsavel: 'Responsável', equipe: 'Equipe',
};

export interface Convite {
  readonly organizacao: string;
  readonly evento: string | null;
  readonly parceiro?: string | null;
  readonly papeis: readonly string[];
}

export function textoDoConvite(convite: Convite): { assunto: string; texto: string } {
  const onde = convite.parceiro ? `${convite.parceiro} no evento ${convite.evento ?? ''}`.trim() : (convite.evento ?? convite.organizacao);
  return {
    assunto: `Convite para a equipe: ${onde}`,
    texto: [
      `Você foi convidado para a equipe de ${onde}.`,
      `Papéis: ${convite.papeis.map((papel) => NOMES_DOS_PAPEIS[papel] ?? papel).join(', ')}.`,
      '',
      'Para aceitar, entre no Acessa Evento com este mesmo e-mail. O convite aparece assim que você entrar e vale por 14 dias.',
      'Se você não esperava este convite, ignore este e-mail. Nada acontece sem o seu aceite.',
    ].join('\n'),
  };
}
