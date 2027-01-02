/** As peças que um evento pode ter, na ordem e com os textos do quadro aprovado (ADR 0060). */
import type { NomeIcone } from '@acessa-evento/ui';

export interface PecaDoEvento {
  readonly id: IdDaPeca;
  readonly nome: string;
  readonly texto: string;
  readonly grupo: string;
  readonly icone: NomeIcone;
  /** Outras palavras que a pessoa pode procurar. */
  readonly busca: string;
}

export type IdDaPeca = 'programacao' | 'salas' | 'percursos' | 'palestrantes' | 'expositores' | 'patrocinadores' | 'trabalhos' | 'lotes' | 'cupom' | 'espera' | 'perguntas' | 'idade' | 'kit' | 'equipe' | 'certificado' | 'opiniao';

export const PECAS: readonly PecaDoEvento[] = [
  { id: 'programacao', nome: 'Programação', texto: 'Atividades por dia e hora', grupo: 'O que vai acontecer', icone: 'pecaProgramacao', busca: 'agenda sessao horario oficina' },
  { id: 'salas', nome: 'Salas e mapa', texto: 'Onde fica cada coisa', grupo: 'O que vai acontecer', icone: 'pecaSalas', busca: 'planta local lugar' },
  { id: 'percursos', nome: 'Percursos', texto: 'Distâncias, largada e chegada', grupo: 'O que vai acontecer', icone: 'pecaPercursos', busca: 'corrida trajeto prova' },
  { id: 'palestrantes', nome: 'Palestrantes', texto: 'Quem fala, com foto e cargo', grupo: 'Quem vai aparecer', icone: 'pecaPalestrantes', busca: 'convidado pessoa artista atracao' },
  { id: 'expositores', nome: 'Expositores', texto: 'Estandes, montagem e contrato', grupo: 'Quem vai aparecer', icone: 'pecaExpositores', busca: 'estande feira loja contrato exposicao' },
  { id: 'patrocinadores', nome: 'Patrocinadores', texto: 'Marcas que apoiam', grupo: 'Quem vai aparecer', icone: 'pecaPatrocinadores', busca: 'apoio marca parceiro' },
  { id: 'trabalhos', nome: 'Trabalhos', texto: 'Receber, avaliar e aprovar', grupo: 'Quem vai aparecer', icone: 'pecaTrabalhos', busca: 'artigo resumo submissao congresso cientifico poster' },
  { id: 'lotes', nome: 'Lotes', texto: 'O preço muda por data ou vaga', grupo: 'Como as pessoas entram', icone: 'pecaLotes', busca: 'ingresso preco virada' },
  { id: 'cupom', nome: 'Cupom', texto: 'Desconto com um código', grupo: 'Como as pessoas entram', icone: 'pecaCupom', busca: 'desconto promocao codigo' },
  { id: 'espera', nome: 'Lista de espera', texto: 'Chama quem ficou sem vaga', grupo: 'Como as pessoas entram', icone: 'pecaEspera', busca: 'esgotado vaga fila' },
  { id: 'perguntas', nome: 'Perguntas na inscrição', texto: 'Só o que você precisa saber', grupo: 'Como as pessoas entram', icone: 'pecaPerguntas', busca: 'formulario camiseta alimentar' },
  { id: 'idade', nome: 'Idade e documentos', texto: 'Quem pode entrar e o que levar', grupo: 'Como as pessoas entram', icone: 'pecaIdade', busca: 'classificacao menor responsavel regra' },
  { id: 'kit', nome: 'Retirada do kit', texto: 'Dia, lugar e quem já pegou', grupo: 'Como as pessoas entram', icone: 'pecaKit', busca: 'corrida camiseta entrega credencial' },
  { id: 'equipe', nome: 'Equipe', texto: 'Cada um cuida da sua parte', grupo: 'Quem ajuda você', icone: 'pecaEquipe', busca: 'portaria ajudar dividir voluntario' },
  { id: 'certificado', nome: 'Certificado', texto: 'Sai sozinho para quem veio', grupo: 'Depois do evento', icone: 'pecaCertificado', busca: 'horas diploma presenca' },
  { id: 'opiniao', nome: 'Opinião de quem foi', texto: 'Três perguntas curtas', grupo: 'Depois do evento', icone: 'pecaOpiniao', busca: 'avaliacao pesquisa nota' },
];

export const pecaPorId = (id: string): PecaDoEvento | undefined => PECAS.find((peca) => peca.id === id);
