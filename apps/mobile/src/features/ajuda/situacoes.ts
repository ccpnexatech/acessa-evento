/** O que a Ajuda responde sem ninguém do outro lado: quatro situações e as dúvidas que mais aparecem (ADR 0058). */
import type { ImageSourcePropType } from 'react-native';
import type { CorDoCartao } from '@acessa-evento/ui';

export type Situacao = 'ingresso' | 'lugar' | 'perdi' | 'desistir';

/* eslint-disable @typescript-eslint/no-require-imports -- imagem estática: o empacotador só resolve com require literal. */
export const SITUACOES: readonly { valor: Situacao; rotulo: string; cor: CorDoCartao; imagem: ImageSourcePropType }[] = [
  { valor: 'ingresso', rotulo: 'Ingresso falhou', cor: 'anil', imagem: require('../../../assets/ajuda/ingresso.png') as ImageSourcePropType },
  { valor: 'lugar', rotulo: 'Não acho o lugar', cor: 'petroleo', imagem: require('../../../assets/ajuda/lugar.png') as ImageSourcePropType },
  { valor: 'perdi', rotulo: 'Perdi algo', cor: 'vinho', imagem: require('../../../assets/ajuda/perdi.png') as ImageSourcePropType },
  { valor: 'desistir', rotulo: 'Quero desistir', cor: 'roxo', imagem: require('../../../assets/ajuda/desistir.png') as ImageSourcePropType },
];
/* eslint-enable @typescript-eslint/no-require-imports */

export const RESPOSTAS: Readonly<Record<Situacao, { titulo: string; texto: string; acao: string }>> = {
  ingresso: { titulo: 'A portaria acha você pelo nome', texto: 'Aumente o brilho da tela e mostre o código de novo. Se ainda assim não ler, diga o seu nome: a equipe encontra o ingresso na lista.', acao: 'Abrir meu ingresso' },
  lugar: { titulo: 'O mapa leva até lá', texto: 'Em Hoje, toque em Como chegar. O portão sem degraus aparece logo embaixo do endereço.', acao: 'Ver como chegar' },
  perdi: { titulo: 'Conte para a organização', texto: 'Diga o que era e onde você estava. Quem cuida dos achados é a equipe do evento.', acao: 'Falar com a organização' },
  desistir: { titulo: 'Dá para devolver pelo app', texto: 'Abra o ingresso e toque em Não posso ir. A vaga passa para outra pessoa na hora.', acao: 'Ver meus ingressos' },
};

export const DUVIDAS: readonly { pergunta: string; resposta: string }[] = [
  { pergunta: 'Posso sair e voltar?', resposta: 'Mostre o mesmo código na volta. A equipe vê que você já tinha entrado.' },
  { pergunta: 'Que documento levo para a meia?', resposta: 'O que dá direito à meia: carteira de estudante, documento com a idade, documento da pessoa com deficiência ou ID Jovem. Ele só é conferido na entrada.' },
  { pergunta: 'Posso passar o ingresso para outra pessoa?', resposta: 'Não. O ingresso tem o seu nome. Se você não puder ir, devolva: a vaga passa para outra pessoa.' },
  { pergunta: 'Preciso de internet no dia?', resposta: 'Não. O ingresso e a programação ficam guardados no celular depois que você abre o app uma vez.' },
];
