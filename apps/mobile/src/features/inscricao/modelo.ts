/** Tipos e regras puras da inscrição (feature 02), iguais aos da API. */
export type RecursoEvento = 'libras' | 'legenda' | 'audiodescricao' | 'acesso_sem_degraus';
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

export interface ResumoEvento {
  readonly id: string;
  readonly slug: string;
  readonly nome: string;
  readonly inicio: string;
  readonly fim: string;
  readonly local: string;
  readonly recursosOferecidos: readonly RecursoEvento[];
  readonly inscricoesAbertas: boolean;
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

export const reais = (centavos: number): string =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(centavos / 100);

/** "1 a 3 de julho de 2026" — datas de calendário, sem fuso. Anos diferentes aparecem os dois (relatório U6). */
export function periodo(inicio: string, fim: string): string {
  const f = (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...o }).format(new Date(`${d}T12:00:00Z`));
  if (inicio === fim) return f(inicio, { day: 'numeric', month: 'long', year: 'numeric' });
  if (inicio.slice(0, 4) !== fim.slice(0, 4)) {
    return `${f(inicio, { day: 'numeric', month: 'long', year: 'numeric' })} a ${f(fim, { day: 'numeric', month: 'long', year: 'numeric' })}`;
  }
  const mesmoMes = inicio.slice(0, 7) === fim.slice(0, 7);
  return mesmoMes
    ? `${f(inicio, { day: 'numeric' })} a ${f(fim, { day: 'numeric', month: 'long', year: 'numeric' })}`
    : `${f(inicio, { day: 'numeric', month: 'long' })} a ${f(fim, { day: 'numeric', month: 'long', year: 'numeric' })}`;
}

/** Só dígitos, agrupados de 4 em 4 para leitura. */
export const formatarCartao = (texto: string): string =>
  texto.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');

export function luhnValido(numero: string): boolean {
  const d = numero.replace(/\D/g, '');
  if (d.length < 13 || d.length > 19) return false;
  let soma = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    soma += n;
  }
  return soma % 10 === 0;
}
