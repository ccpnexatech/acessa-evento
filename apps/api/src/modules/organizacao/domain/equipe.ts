/** Papéis, convites e membros da equipe do evento e da organização. */
import { ErroDominio } from '../../../shared/dominio/erro.ts';
import { normalizarEmail } from '../../conta/domain/regras.ts';

export const PAPEIS_EVENTO = ['admin', 'conteudo', 'credenciamento', 'financeiro', 'comercial', 'comunicacao', 'operacao', 'acessibilidade'] as const;
export const PAPEIS_ORGANIZACAO = ['dono', 'admin'] as const;
export type PapelEvento = (typeof PAPEIS_EVENTO)[number];

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,253}\.[^\s@.]{2,}$/;

export function validarEmailDeConvite(email: unknown): string {
  const normal = typeof email === 'string' ? normalizarEmail(email) : '';
  if (!EMAIL.test(normal)) throw new ErroDominio('dados_invalidos', 'E-mail: confira o endereço, como nome@exemplo.com.br.');
  return normal;
}

export function validarPapeis(papeis: unknown, permitidos: readonly string[]): string[] {
  if (!Array.isArray(papeis) || papeis.length === 0 || papeis.some((papel) => typeof papel !== 'string' || !permitidos.includes(papel))) {
    throw new ErroDominio('dados_invalidos', 'Papéis: escolha pelo menos um papel da lista.');
  }
  return [...new Set(papeis as string[])];
}

export interface DadosConvite {
  readonly email: string;
  /** Como quem convida chama a pessoa; aparece na equipe até ela aceitar. */
  readonly nome: string | null;
  readonly papeis: string[];
}

export function validarConvite(corpo: unknown, permitidos: readonly string[]): DadosConvite {
  const campos = (corpo ?? {}) as Record<string, unknown>;
  const nome = typeof campos['nome'] === 'string' ? campos['nome'].trim() : '';
  if (nome.length === 1 || nome.length > 80) throw new ErroDominio('dados_invalidos', 'Nome: use de 2 a 80 letras.');
  return { email: validarEmailDeConvite(campos['email']), nome: nome || null, papeis: validarPapeis(campos['papeis'], permitidos) };
}

export interface DadosMembro {
  readonly papeis: string[];
  readonly cargo: string | null;
  readonly exibirPublico: boolean;
}

export function validarMembro(corpo: unknown): DadosMembro {
  const campos = (corpo ?? {}) as Record<string, unknown>;
  const cargo = typeof campos['cargo'] === 'string' ? campos['cargo'].trim() : '';
  if (cargo.length === 1 || cargo.length > 80) throw new ErroDominio('dados_invalidos', 'Cargo: use de 2 a 80 letras.');
  const exibirPublico = campos['exibirPublico'] === true;
  // Aparecer na página do evento sem cargo não diz nada a quem lê.
  if (exibirPublico && !cargo) throw new ErroDominio('dados_invalidos', 'Cargo: informe o cargo de quem aparece na página do evento.');
  return { papeis: validarPapeis(campos['papeis'], PAPEIS_EVENTO), cargo: cargo || null, exibirPublico };
}
