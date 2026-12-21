/** Tipos e regras puras da inscrição (feature 02), iguais aos da API. */
import type { RecursoEvento, TipoEvento } from '../../shared/vitrine/vocabulario';
import { semAcento } from '../../shared/texto';

export { FILTROS_RECURSO, NOME_TIPO_EVENTO, TIPOS_EVENTO, iconeDoTipo } from '../../shared/vitrine/vocabulario';
export type { RecursoEvento, TipoEvento } from '../../shared/vitrine/vocabulario';
export type RecursoPedido = RecursoEvento | 'acompanhante';
export type Metodo = 'pix' | 'cartao';

export const NOME_RECURSO_EVENTO: Readonly<Record<RecursoPedido, string>> = {
  libras: 'Libras',
  legenda: 'Legenda',
  audiodescricao: 'Audiodescrição',
  acesso_sem_degraus: 'Acesso sem degraus',
  acompanhante: 'Acompanhante',
};

/** Como o pedido aparece na inscrição: o que a pessoa ganha, não o nome técnico. */
export const PEDIDOS_ACESSIBILIDADE: readonly { valor: RecursoPedido; rotulo: string; dica: string }[] = [
  { valor: 'libras', rotulo: 'Intérprete de Libras', dica: 'Lugar reservado perto do intérprete.' },
  { valor: 'legenda', rotulo: 'Legenda ao vivo', dica: 'Telão ou celular com a fala em texto.' },
  { valor: 'audiodescricao', rotulo: 'Audiodescrição', dica: 'Fone com a descrição do que aparece no palco.' },
  { valor: 'acesso_sem_degraus', rotulo: 'Acesso sem degraus', dica: 'Rotas com rampa ou elevador e lugar para cadeira de rodas.' },
  { valor: 'acompanhante', rotulo: 'Acompanhante', dica: 'Entrada de uma pessoa de apoio com você.' },
];

/** Filtros da vitrine. A busca só vai para a API com 2 letras ou mais, como a API pede. */
export interface FiltrosEventos {
  readonly recurso?: RecursoEvento;
  readonly tipo?: TipoEvento;
  readonly busca?: string;
}

export const buscaValida = (texto: string | undefined): string | undefined => {
  const limpo = (texto ?? '').trim().replace(/\s+/g, ' ');
  return limpo.length >= 2 ? limpo.slice(0, 60) : undefined;
};

export const temFiltro = (filtros: FiltrosEventos): boolean => Boolean(filtros.recurso || filtros.tipo || buscaValida(filtros.busca));

export interface ResumoEvento {
  readonly id: string;
  readonly slug: string;
  readonly nome: string;
  readonly inicio: string;
  readonly fim: string;
  readonly local: string;
  readonly recursosOferecidos: readonly RecursoEvento[];
  readonly inscricoesAbertas: boolean;
  /** Ausentes numa API antiga: o cartão mostra só o resto. */
  readonly tipo?: TipoEvento;
  readonly termos?: readonly string[];
  /** Foto da capa e o que ela mostra; vêm juntas ou nenhuma (ADR 0045). */
  readonly capaUrl?: string | null;
  readonly capaDescricao?: string | null;
}

/** A capa só aparece com descrição: quem não enxerga ouve o que a foto mostra. */
export function capaDoEvento(evento: Pick<ResumoEvento, 'capaUrl' | 'capaDescricao'>): { uri: string; descricao: string } | null {
  return evento.capaUrl && evento.capaDescricao ? { uri: evento.capaUrl, descricao: evento.capaDescricao } : null;
}

/** Situação do evento hoje, para o selo do cartão: "Acontecendo agora", "Hoje" ou nada. */
export function situacao(evento: Pick<ResumoEvento, 'inicio' | 'fim'>, hoje: string): 'agora' | 'encerrado' | 'futuro' {
  if (evento.fim < hoje) return 'encerrado';
  if (evento.inicio <= hoje) return 'agora';
  return 'futuro';
}

export interface TipoIngresso {
  readonly id: string;
  readonly nome: string;
  readonly descricao: string | null;
  readonly precoCentavos: number;
  readonly esgotado: boolean;
  /** Ausente nos eventos da v1.0.0: vale como inteira (ADR 0027). */
  readonly modalidade?: 'inteira' | 'meia' | 'acompanhante' | 'cortesia';
}

/** Motivos de meia-entrada iguais aos da API. O documento é conferido na entrada, nunca enviado (feature 09). */
export type MotivoMeia = 'estudante' | 'idoso' | 'pcd' | 'acompanhante_pcd' | 'jovem_baixa_renda' | 'professor' | 'doador_sangue';

export const MOTIVOS_MEIA: readonly { valor: MotivoMeia; rotulo: string; aviso: string; dica?: string }[] = [
  { valor: 'estudante', rotulo: 'Estudante', aviso: 'Leve a carteira de estudante. Ela será conferida na entrada.' },
  { valor: 'idoso', rotulo: 'Pessoa com 60 anos ou mais', aviso: 'Leve um documento com foto que mostre sua idade. Ele será conferido na entrada.' },
  { valor: 'pcd', rotulo: 'Pessoa com deficiência', aviso: 'Leve um documento que comprove a deficiência. Ele será conferido na entrada.' },
  { valor: 'acompanhante_pcd', rotulo: 'Acompanhante de pessoa com deficiência', aviso: 'Entre junto com a pessoa que você acompanha. O documento dela será conferido na entrada.' },
  { valor: 'jovem_baixa_renda', rotulo: 'Jovem de 15 a 29 anos de baixa renda (ID Jovem)', aviso: 'Leve a ID Jovem. Ela será conferida na entrada.' },
  { valor: 'professor', rotulo: 'Professor', dica: 'Onde a lei do estado garante ou o evento oferece.', aviso: 'Leve um comprovante de que você dá aula. Ele será conferido na entrada.' },
  { valor: 'doador_sangue', rotulo: 'Doador de sangue', dica: 'Onde a lei do estado garante ou o evento oferece.', aviso: 'Leve a carteira de doador. Ela será conferida na entrada.' },
];

export interface DetalheEvento extends ResumoEvento {
  readonly descricao: string | null;
  readonly fuso: string;
  readonly tipos: readonly TipoIngresso[];
  readonly destaques: readonly { readonly titulo: string; readonly inicio: string }[];
  /** Quem organiza e quem responde por ele (A3 do design). Ausentes numa API antiga. */
  readonly organizacao?: string | null;
  readonly mesa?: readonly { readonly nome: string; readonly cargo: string | null }[];
}

export interface Ingresso {
  readonly id: string;
  readonly evento: { readonly slug: string; readonly nome: string; readonly inicio: string; readonly fim: string; readonly local: string };
  readonly tipo: string;
  /** Nome do crachá; null enquanto o primeiro acesso não foi concluído. */
  readonly nome: string | null;
  readonly emitidoEm: string;
  /** Token assinado (ADR 0006): o QR vale sem internet. */
  readonly qr: string;
  /** Primeiro check-in, quando já entrou. */
  readonly checkin: { readonly em: string; readonly portao: string } | null;
}

/** Só dígitos, agrupados de 4 em 4 para leitura. */
export const formatarCartao = (texto: string): string =>
  texto.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');

export function luhnValido(numero: string): boolean {
  const digitos = numero.replace(/\D/g, '');
  if (digitos.length < 13 || digitos.length > 19) return false;
  let soma = 0;
  for (let indice = 0; indice < digitos.length; indice++) {
    let digito = Number(digitos[digitos.length - 1 - indice]);
    if (indice % 2 === 1) {
      digito *= 2;
      if (digito > 9) digito -= 9;
    }
    soma += digito;
  }
  return soma % 10 === 0;
}


/**
 * Filtros aplicados na cópia salva, quando o Explorar está sem internet
 * (ADR 0048). Busca por nome, local ou assunto, sem acento e sem maiúscula.
 */
export function filtrarLocal(eventos: readonly ResumoEvento[], filtros: FiltrosEventos): ResumoEvento[] {
  const busca = filtros.busca ? semAcento(filtros.busca) : null;
  return eventos.filter((evento) =>
    (!filtros.recurso || evento.recursosOferecidos.includes(filtros.recurso))
    && (!filtros.tipo || evento.tipo === filtros.tipo)
    && (!busca || [evento.nome, evento.local, ...(evento.termos ?? [])].some((texto) => semAcento(texto).includes(busca))));
}
