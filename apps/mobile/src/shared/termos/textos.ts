/**
 * Termos de uso e Política de privacidade em linguagem simples.
 *
 * Revisados contra a LGPD (Lei 13.709/2018, arts. 7, 9, 11, 14, 18, 33 e 41),
 * o CDC (Lei 8.078/1990, arts. 6, 31 e 49), a lei da meia-entrada
 * (Lei 12.933/2013 e Decreto 8.537/2015), o Estatuto da Pessoa Idosa
 * (Lei 10.741/2003, art. 23), a Resolução CD/ANPD 19/2024 (transferência
 * internacional) e a regra de exclusão de conta do Google Play.
 * Cada frase sobre o sistema segue uma decisão registrada: ADR 0006, 0012,
 * 0017, 0024, 0036, 0037 e a feature 09. Mudou algo material aqui: troque
 * VERSAO_TERMOS no app e na API, e quem já aceitou lê de novo.
 *
 * Quem controla os dados e o canal do encarregado vêm do build
 * (EXPO_PUBLIC_CONTROLADOR e EXPO_PUBLIC_CONTATO_PRIVACIDADE), para que o
 * repositório público não carregue dados de ninguém.
 */
import { CONTATO_PRIVACIDADE, CONTROLADOR } from '../config';

export interface SecaoTexto {
  readonly titulo: string;
  readonly paragrafos: readonly string[];
}

export interface Documento {
  readonly titulo: string;
  readonly versao: string;
  readonly secoes: readonly SecaoTexto[];
}

export interface Responsavel {
  /** Nome e CNPJ de quem opera o app. */
  readonly controlador?: string | undefined;
  /** E-mail do encarregado de dados (LGPD, art. 41). */
  readonly contato?: string | undefined;
}

export const VERSAO_TERMOS = '2026-12-20';

const operadoPor = (empresa: Responsavel) => (empresa.controlador ? `por ${empresa.controlador}` : 'pela empresa que publica o app na loja');
const canal = (empresa: Responsavel) => (empresa.contato ? `pelo e-mail ${empresa.contato}` : 'pelo e-mail de contato da página do app na loja');

export function termos(empresa: Responsavel = {}): Documento {
  return {
    titulo: 'Termos de uso',
    versao: VERSAO_TERMOS,
    secoes: [
      {
        titulo: 'Quem somos',
        paragrafos: [
          `O Acessa Evento é operado ${operadoPor(empresa)}. Ele mostra a agenda do evento, guarda o seu ingresso e ajuda a pedir recursos de acessibilidade.`,
          'Cada evento tem uma organização própria. Ela é quem vende o ingresso e responde pela programação, pelos preços e pelos recursos oferecidos.',
        ],
      },
      {
        titulo: 'Sua conta',
        paragrafos: [
          'Você entra com o seu e-mail e um código que enviamos a ele. Não existe senha.',
          'O nome do crachá aparece para a equipe do evento. Use o seu nome.',
          'Para criar uma conta é preciso ter 18 anos ou a autorização de quem é responsável por você.',
        ],
      },
      {
        titulo: 'Compra e desistência',
        paragrafos: [
          'Antes de pagar você vê o preço final, que é o valor cobrado.',
          'Comprou pelo app, pode desistir em até 7 dias depois da compra e recebe todo o valor de volta, pela mesma forma de pagamento (Código de Defesa do Consumidor, art. 49).',
          `Depois desse prazo, vale a política de cancelamento do evento. Para desistir ou pedir reembolso, escreva ${canal(empresa)}.`,
        ],
      },
      {
        titulo: 'Meia-entrada',
        paragrafos: [
          'Têm direito por lei: estudantes, pessoas com 60 anos ou mais, pessoas com deficiência e um acompanhante quando necessário, e jovens de 15 a 29 anos de baixa renda com a ID Jovem.',
          'Professores e doadores de sangue têm direito onde a lei do estado garante, ou quando o evento oferece.',
          'Você só declara o motivo. O documento é conferido na entrada; se você não apresentar, vale a regra que a organização definiu para esse caso.',
        ],
      },
      {
        titulo: 'Ingresso e uso correto',
        paragrafos: [
          'O ingresso é pessoal. O QR funciona sem internet e é conferido na entrada.',
          'Não tente copiar ingressos, usar a conta de outra pessoa ou atrapalhar o funcionamento do app. Contas usadas assim podem ser suspensas.',
        ],
      },
      {
        titulo: 'Mudanças nestes termos',
        paragrafos: ['Se algo importante mudar, o app mostra a versão nova e pede o seu aceite antes de continuar.'],
      },
    ],
  };
}

export function privacidade(empresa: Responsavel = {}): Documento {
  return {
    titulo: 'Política de privacidade',
    versao: VERSAO_TERMOS,
    secoes: [
      {
        titulo: 'Quem cuida dos seus dados',
        paragrafos: [
          `${empresa.controlador ?? 'A empresa que publica o app na loja'} decide como os dados da sua conta são tratados (controladora, pela LGPD).`,
          'A organização de cada evento é controladora dos dados da inscrição nesse evento. Nós tratamos esses dados em nome dela.',
          `O encarregado de dados atende ${canal(empresa)}. Respondemos em até 15 dias.`,
        ],
      },
      {
        titulo: 'O que guardamos e por quê',
        paragrafos: [
          'Conta: e-mail e nome do crachá, para você entrar e ser reconhecido no evento. Base legal: execução do contrato.',
          'Ingressos, compras e entradas no evento (portão e horário), para emitir e conferir o ingresso. Base legal: execução do contrato e obrigação legal fiscal.',
          'Erros técnicos do app, sem e-mail nem token, para corrigir falhas. Base legal: legítimo interesse.',
          'Registros de acesso: data, hora e endereço IP de quando você entra e usa o app. Base legal: obrigação legal (Marco Civil da Internet, art. 15).',
          'Não usamos seus dados para anúncios, não os vendemos e não traçamos perfil.',
        ],
      },
      {
        titulo: 'Dados sensíveis',
        paragrafos: [
          'Os recursos de acessibilidade que você pede podem revelar uma deficiência. Só guardamos se você marcar, e marcar é o seu consentimento para que a organização use essa informação apenas para preparar o seu atendimento.',
          'O motivo da meia-entrada também pode ser sensível. Ele é usado só para conferir o seu direito na entrada, como a lei exige.',
          'Nunca pedimos foto nem número de documento para a meia-entrada.',
          'Quem trabalha na divulgação do evento não vê pedidos de acessibilidade nem motivos de meia-entrada.',
        ],
      },
      {
        titulo: 'Com quem compartilhamos',
        paragrafos: [
          'Com a organização do evento em que você se inscreveu.',
          'Com os serviços que mantêm o app no ar: Render (servidor), Neon sobre a Amazon Web Services (banco de dados), Brevo (envio do código por e-mail) e Sentry (erros técnicos).',
          'Render, Neon, Amazon e Sentry ficam nos Estados Unidos, e a Brevo na União Europeia. Essa transferência para fora do Brasil segue o art. 33 da LGPD, com as garantias contratuais de proteção de dados de cada serviço.',
        ],
      },
      {
        titulo: 'Por quanto tempo',
        paragrafos: [
          'Os pedidos de acessibilidade e o motivo da meia-entrada são apagados 30 dias depois que o evento termina.',
          'Os registros de compra ficam 5 anos, porque a lei fiscal exige. Se você excluir a conta, eles deixam de ter o seu nome.',
          'Os registros de acesso ficam 6 meses, em sigilo, mesmo se você excluir a conta, porque o Marco Civil da Internet exige. Só saem do sigilo por ordem judicial.',
          'O resto sai quando você exclui a conta.',
        ],
      },
      {
        titulo: 'Seus direitos',
        paragrafos: [
          'Em Ajuda, a qualquer momento: baixar todos os seus dados e excluir a sua conta.',
          `Também ${canal(empresa)}: confirmar o que guardamos, corrigir um dado, saber com quem compartilhamos, retirar o consentimento de um pedido de acessibilidade e pedir que ele seja apagado antes do prazo.`,
          'Se não ficar satisfeito com a resposta, você pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD), em gov.br/anpd.',
        ],
      },
      {
        titulo: 'Segurança',
        paragrafos: [
          'O acesso ao app usa código de uso único, e a sessão fica guardada no cofre do celular. No servidor, códigos e sessões ficam guardados só como hash, que não dá para reverter.',
          'Ao sair da conta, nada seu fica guardado neste celular.',
          'Se acontecer um incidente que possa trazer risco a você, avisamos você e a ANPD.',
        ],
      },
    ],
  };
}

const responsavel: Responsavel = { controlador: CONTROLADOR, contato: CONTATO_PRIVACIDADE };
export const TERMOS = termos(responsavel);
export const PRIVACIDADE = privacidade(responsavel);
