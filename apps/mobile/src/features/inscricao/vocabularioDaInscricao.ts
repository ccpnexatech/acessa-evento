/** Como a inscrição chama cada pedido de acessibilidade e cada motivo de meia-entrada. */
import type { RecursoEvento } from '../../shared/vitrine/vocabulario';

export type RecursoPedido = RecursoEvento | 'acompanhante';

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
