/** Como a inscrição chama cada pedido de acessibilidade e cada motivo de meia-entrada. */
import type { RecursoEvento, RecursoOferecido } from '../../shared/vitrine/vocabulario';

export type RecursoPedido = RecursoEvento | 'acompanhante';

export const NOME_RECURSO_EVENTO: Readonly<Record<RecursoPedido | RecursoOferecido, string>> = {
  libras: 'Libras',
  legenda: 'Legenda',
  audiodescricao: 'Audiodescrição',
  acesso_sem_degraus: 'Acesso sem degraus',
  acompanhante: 'Acompanhante',
  banheiro_acessivel: 'Banheiro acessível',
  lugar_calmo: 'Lugar calmo',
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

export const MOTIVOS_MEIA: readonly { valor: MotivoMeia; rotulo: string; dica: string }[] = [
  { valor: 'estudante', rotulo: 'Estudo', dica: 'Leve a carteira de estudante' },
  { valor: 'idoso', rotulo: 'Tenho 60 anos ou mais', dica: 'Leve um documento com foto' },
  { valor: 'pcd', rotulo: 'Tenho deficiência', dica: 'Leve um documento que comprove a deficiência' },
  { valor: 'acompanhante_pcd', rotulo: 'Acompanho uma pessoa com deficiência', dica: 'Leve o documento dela e entrem juntos' },
  { valor: 'jovem_baixa_renda', rotulo: 'Tenho de 15 a 29 anos e baixa renda', dica: 'Leve a ID Jovem' },
  { valor: 'professor', rotulo: 'Dou aulas', dica: 'Leve um comprovante. Vale onde a lei do estado garante ou o evento oferece' },
  { valor: 'doador_sangue', rotulo: 'Doo sangue', dica: 'Leve a carteira de doador. Vale onde a lei do estado garante ou o evento oferece' },
];
