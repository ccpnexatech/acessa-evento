/** Quem ajuda a fazer o evento: quem já aceitou e quem ainda não respondeu ao convite. Regras puras. */
import type { ItemDaPeca, Registro } from './modelo';

/** O que a tela diz e o papel que a API dá (ADR 0010). */
const PAPEIS = [['Portaria', 'credenciamento'], ['Programação', 'conteudo'], ['Ingressos', 'financeiro'], ['Expositores', 'comercial'], ['Avisos', 'comunicacao'], ['Tudo', 'admin']] as const;

export const papelDa = (escolha: string): string => PAPEIS.find(([nome]) => nome === escolha)?.[1] ?? 'credenciamento';
const nomeDoPapel = (papeis: unknown): string => {
  const lista = Array.isArray(papeis) ? papeis as string[] : [];
  return lista.includes('admin') ? 'Tudo' : PAPEIS.find(([, papel]) => lista.includes(papel))?.[0] ?? 'Ajuda';
};

interface RespostaDaEquipe {
  readonly membros: readonly { readonly pessoaId: string; readonly nome: string; readonly papeis: readonly string[] }[];
  readonly convites: readonly { readonly id: string; readonly email: string; readonly nome?: string | null; readonly papeis: readonly string[]; readonly situacao: string }[];
}

/** Junta membros e convites numa lista só; convite aceito já virou membro. */
export const registrosDaEquipe = ({ membros, convites }: RespostaDaEquipe): Registro[] => [
  ...membros.map(({ pessoaId, nome, papeis }) => ({ id: pessoaId, nome, contato: '', papeis, convite: false })),
  ...convites.filter(({ situacao }) => situacao === 'aguardando').map(({ id, email, nome, papeis }) => ({ id, nome: nome ?? email, contato: email, papeis, convite: true })),
];

export const itensDaEquipe = (registros: readonly Registro[]): ItemDaPeca[] =>
  registros.map((registro) => ({ id: registro.id, textos: [String(registro['nome'] ?? ''), registro['convite'] ? 'Convite enviado' : ''], escolha: nomeDoPapel(registro['papeis']) }));

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/;
export const emailValido = (texto: string): boolean => EMAIL.test(texto.trim());
