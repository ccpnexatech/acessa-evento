/** O ingresso da pessoa como a API devolve e o aparelho guarda. */
import type { SituacaoDoEvento } from '../../shared/evento/bilhete';
import type { TipoEvento } from '../../shared/vitrine/vocabulario';

export interface Ingresso {
  readonly id: string;
  readonly evento: { readonly slug: string; readonly nome: string; readonly inicio: string; readonly fim: string; readonly local: string;
    readonly tipo?: TipoEvento; readonly arte?: string | null; readonly situacao?: SituacaoDoEvento;
    readonly abre?: string | null; readonly fecha?: string | null; readonly endereco?: string | null; readonly portao?: string | null };
  readonly tipo: string;
  /** Nome do crachá; null enquanto o primeiro acesso não foi concluído. */
  readonly nome: string | null;
  readonly emitidoEm: string;
  /** Quanto custou; ausente numa API antiga. */
  readonly valorCentavos?: number;
  /** Token assinado (ADR 0006): o QR vale sem internet. */
  readonly qr: string;
  /** Primeiro check-in, quando já entrou. */
  readonly checkin: { readonly em: string; readonly portao: string } | null;
}
