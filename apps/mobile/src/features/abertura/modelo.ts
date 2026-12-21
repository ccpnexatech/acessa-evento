/** Passos e textos das boas-vindas (B+ do design), sem tela. */
import type { NomeXilo } from '../../shared/xilo/Xilo';

export type Passo = 'oi' | 'ver' | 'sentir' | 'interesses' | 'pedidos' | 'pronto';

/** Os passos que contam no "Passo N de 4"; a abertura e o fim não contam. */
export const PASSOS_CONTADOS: readonly Passo[] = ['ver', 'sentir', 'interesses', 'pedidos'];
const ORDEM: readonly Passo[] = ['oi', ...PASSOS_CONTADOS, 'pronto'];

export const proximo = (passo: Passo): Passo => ORDEM[ORDEM.indexOf(passo) + 1] ?? 'pronto';
export const anterior = (passo: Passo): Passo => ORDEM[ORDEM.indexOf(passo) - 1] ?? 'oi';
export const contagem = (passo: Passo): string | null => {
  const indice = PASSOS_CONTADOS.indexOf(passo);
  return indice < 0 ? null : `Passo ${indice + 1} de ${PASSOS_CONTADOS.length}`;
};

/** O que o app usa do aparelho e da pessoa. Símbolo sempre com texto ao lado. */
export const PEDIDOS: readonly { readonly simbolo: NomeXilo; readonly titulo: string; readonly texto: string }[] = [
  { simbolo: 'simboloIngresso', titulo: 'Seu e-mail', texto: 'Para entrar sem senha: enviamos um código. Não vendemos nem compartilhamos.' },
  { simbolo: 'simboloCamera', titulo: 'Câmera', texto: 'Só para ler QR, e só se você for da equipe de um evento. Pedimos na hora de ler, nunca antes.' },
  { simbolo: 'simboloAviso', titulo: 'Notificações', texto: 'Não enviamos. Os avisos do evento aparecem dentro do app, quando você abre.' },
  { simbolo: 'simboloMapa', titulo: 'Localização, contatos e microfone', texto: 'Não pedimos.' },
  { simbolo: 'simboloLibras', titulo: 'Pedido de acessibilidade', texto: 'Você conta só se quiser, ao se inscrever. Só a equipe do evento vê, e apagamos 30 dias depois.' },
  { simbolo: 'simboloPrivacidade', titulo: 'Seus dados', texto: 'Você pode baixar tudo ou apagar a conta quando quiser, no Perfil.' },
];
