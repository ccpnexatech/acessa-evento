/** Registro de auditoria de uma escrita num cadastro simples. */
import type { Auditoria } from '../../../shared/dominio/erro.ts';
import { cadastro } from '../domain/catalogo.ts';
import type { NomeCadastro } from '../domain/catalogo.ts';

export interface Escrita {
  readonly atorId: string;
  readonly nome: NomeCadastro;
  readonly operacao: 'criar' | 'alterar' | 'apagar';
  readonly escopoId: string;
  readonly id: string;
  readonly campos?: string[];
}

/** Guarda o que mudou, nunca o conteúdo: aviso e contrato podem ter dado pessoal. */
export function auditarEscrita(auditoria: Auditoria, escrita: Escrita): Promise<void> {
  const { atorId, nome, operacao, escopoId, id, campos } = escrita;
  const chaveDoEscopo = cadastro(nome).escopo === 'evento' ? 'eventoId' : 'organizacaoId';
  return auditoria.registrar({
    atorId,
    acao: `cadastro.${nome.replaceAll('-', '_')}.${operacao}`,
    dados: { [chaveDoEscopo]: escopoId, id, ...(campos ? { campos } : {}) },
  });
}
