/**
 * Termos de uso e Política de privacidade em linguagem simples, versão 2026-11-03
 * (VERSAO_TERMOS da API). Cada frase segue uma decisão registrada: ADR 0006 (QR
 * sem internet), ADR 0012 (retenção), feature 09 (meia sem documento).
 * Precisa de revisão jurídica antes do lançamento público.
 */
export interface SecaoTexto {
  readonly titulo: string;
  readonly paragrafos: readonly string[];
}

export interface Documento {
  readonly titulo: string;
  readonly versao: string;
  readonly secoes: readonly SecaoTexto[];
}

export const VERSAO_TERMOS = '2026-11-03';

export const TERMOS: Documento = {
  titulo: 'Termos de uso',
  versao: VERSAO_TERMOS,
  secoes: [
    {
      titulo: 'O que o app faz',
      paragrafos: [
        'O Acessa Evento mostra a agenda do evento, guarda o seu ingresso e ajuda a pedir recursos de acessibilidade.',
        'Quem organiza o evento é responsável pela programação, pelos ingressos à venda e pelos recursos oferecidos.',
      ],
    },
    {
      titulo: 'Sua conta',
      paragrafos: [
        'Você entra com o seu e-mail e um código que enviamos a ele. Não existe senha.',
        'O nome no crachá é o que aparece para a equipe do evento. Use o seu nome, sem apelidos ofensivos.',
      ],
    },
    {
      titulo: 'Ingressos',
      paragrafos: [
        'O ingresso é pessoal. O QR funciona sem internet e é conferido na entrada.',
        'Na meia-entrada você declara o motivo. O documento é conferido na entrada; se você não apresentar, vale a regra que a organização definiu para esse caso.',
      ],
    },
    {
      titulo: 'Uso correto',
      paragrafos: ['Não tente copiar ingressos, usar a conta de outra pessoa ou atrapalhar o funcionamento do app. Contas usadas assim podem ser suspensas.'],
    },
  ],
};

export const PRIVACIDADE: Documento = {
  titulo: 'Política de privacidade',
  versao: VERSAO_TERMOS,
  secoes: [
    {
      titulo: 'O que guardamos',
      paragrafos: [
        'Seu e-mail, o nome do crachá, seus ingressos e compras, as atividades que você salvou e, se você pedir, os recursos de acessibilidade.',
        'Nunca pedimos foto nem número de documento para a meia-entrada.',
      ],
    },
    {
      titulo: 'Quem vê',
      paragrafos: [
        'A organização do evento vê seu nome e seu ingresso. Os pedidos de acessibilidade e o motivo da meia-entrada ficam só com quem prepara o atendimento.',
        'Não vendemos seus dados e não os usamos para anúncios.',
      ],
    },
    {
      titulo: 'Por quanto tempo',
      paragrafos: [
        'Os pedidos de acessibilidade e o motivo da meia-entrada são apagados 30 dias depois que o evento termina.',
        'Os registros de compra ficam 5 anos, porque a lei fiscal exige. Se você excluir a conta, eles deixam de ter o seu nome.',
      ],
    },
    {
      titulo: 'Seus direitos',
      paragrafos: [
        'Em Ajuda você baixa todos os seus dados ou exclui a sua conta, quando quiser, sem precisar falar com ninguém.',
        'Ao sair da conta, nada seu fica guardado neste celular.',
      ],
    },
  ],
};
