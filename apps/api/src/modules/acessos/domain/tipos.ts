/** Tipos do controle de acesso: regras, exceções, decisões e leituras. */
import type { Categoria } from '../../cadastros/domain/catalogo.ts';

export interface Regra {
  readonly zonaId: string;
  readonly categoria: Categoria;
  /** Janela opcional (ISO 8601): fora dela a regra não vale. */
  readonly de: string | null;
  readonly ate: string | null;
}

export interface Excecao {
  readonly credencialId: string;
  readonly zonaId: string;
  readonly efeito: 'permite' | 'nega';
}

export interface CredencialDoLeitor {
  readonly id: string;
  readonly categoria: Categoria;
  readonly revogada: boolean;
}

export type MotivoNegado = 'credencial_revogada' | 'sem_regra' | 'excecao' | 'zona_desconhecida';
export type Decisao = { readonly entra: true } | { readonly entra: false; readonly motivo: MotivoNegado };

export interface Leitura {
  /** Gerado no aparelho: reenviar a fila não duplica. */
  readonly id: string;
  readonly credencialId: string | null;
  readonly ingressoId: string | null;
  readonly pontoId: string | null;
  readonly portao: string | null;
  readonly sentido: 'entrada' | 'saida';
  readonly resultado: 'liberado' | 'negado';
  readonly metodo: 'qr' | 'manual';
  readonly feitoEm: string;
}

export type SituacaoLeitura = 'registrada' | 'repetida' | 'ignorada';
