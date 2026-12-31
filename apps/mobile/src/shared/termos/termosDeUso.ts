/** Termos de uso (CDC, lei da meia-entrada). Revisões e regras de versão em documento.ts. */
import { canal, operadoPor, secao, VERSAO_TERMOS } from './documento';
import type { Documento, Responsavel } from './documento';

export function termos(empresa: Responsavel = {}): Documento {
  return {
    titulo: 'Termos de uso',
    versao: VERSAO_TERMOS,
    secoes: [
      secao('Quem somos',
        `O Picote é operado ${operadoPor(empresa)}. Ele mostra a agenda do evento, guarda o seu ingresso e ajuda a pedir recursos de acessibilidade.`,
        'Cada evento tem uma organização própria. Ela é quem vende o ingresso e responde pela programação, pelos preços e pelos recursos oferecidos.',
      ),
      secao('Sua conta',
        'Você entra com o seu e-mail e um código que enviamos a ele. Não existe senha.',
        'O nome do crachá aparece para a equipe do evento. Use o seu nome.',
        'Para criar uma conta é preciso ter 18 anos ou a autorização de quem é responsável por você.',
      ),
      secao('Compra e desistência',
        'Antes de pagar você vê o preço final, que é o valor cobrado.',
        'Comprou pelo app, pode desistir em até 7 dias depois da compra e recebe todo o valor de volta, pela mesma forma de pagamento (Código de Defesa do Consumidor, art. 49).',
        'Ingresso de graça você devolve no próprio app, em "Não posso ir", até o evento acabar. A vaga passa para outra pessoa.',
        `Depois desse prazo, vale a política de cancelamento do evento. Para desistir ou pedir reembolso, escreva ${canal(empresa)}.`,
      ),
      secao('Meia-entrada',
        'Têm direito por lei: estudantes, pessoas com 60 anos ou mais, pessoas com deficiência e um acompanhante quando necessário, e jovens de 15 a 29 anos de baixa renda com a ID Jovem.',
        'Professores e doadores de sangue têm direito onde a lei do estado garante, ou quando o evento oferece.',
        'Você só declara o motivo. O documento é conferido na entrada; se você não apresentar, vale a regra que a organização definiu para esse caso.',
      ),
      secao('Ingresso e uso correto',
        'O ingresso é pessoal. O QR funciona sem internet e é conferido na entrada.',
        'Não tente copiar ingressos, usar a conta de outra pessoa ou atrapalhar o funcionamento do app. Contas usadas assim podem ser suspensas.',
      ),
      secao('Mudanças nestes termos', 'Se algo importante mudar, o app mostra a versão nova e pede o seu aceite antes de continuar.'),
    ],
  };
}
