/**
 * As peças que um evento pode ter (ADR 0056). Cada uma diz para que serve, como
 * aparece para as pessoas e que campos pede; uma tela só desenha todas.
 * `lista` guarda vários itens; `ajuste` muda o próprio evento.
 */
import type { NomeIcone } from '@acessa-evento/ui';
import type { Campo } from './campos';
import { FILTROS_RECURSO } from '../../shared/vitrine/vocabulario';

export interface Peca {
  readonly id: string;
  readonly icone: NomeIcone;
  readonly titulo: string;
  readonly descricao: string;
  /** "Como funciona": o que muda para quem vai ao evento. */
  readonly ajuda: string;
  readonly grupo: string;
  /** Nome da lista na API; sem ele, a peça é um ajuste do evento. */
  readonly lista?: string;
  readonly novo?: string;
  readonly campos: readonly Campo[];
  /** Valores que vão junto sem perguntar. */
  readonly fixos?: Readonly<Record<string, unknown>>;
}

const RECURSOS = FILTROS_RECURSO.map(({ valor, rotulo }) => ({ valor, rotulo }));
const DETALHES = ([['detalheLibras', 'Libras'], ['detalheLegenda', 'Legenda'], ['detalheAudiodescricao', 'Audiodescrição'], ['detalheDegraus', 'Entrada sem degraus']] as const)
  .map(([nome, recurso]) => ({ nome, tipo: 'texto' as const, rotulo: `${recurso}: como é?`, dica: 'Ex.: em todas as sessões' }));
const NOME = { nome: 'nome', tipo: 'texto', rotulo: 'Nome', obrigatorio: true } as const;

export const PECAS: readonly Peca[] = [
  { id: 'vagas', icone: 'ingresso', titulo: 'Vagas', descricao: 'Quantas pessoas cabem', grupo: 'Para abrir', lista: 'tipos-ingresso', novo: 'Criar outro tipo de entrada', fixos: { precoCentavos: 0 },
    ajuda: 'Quando as vagas acabam, quem chega entra na lista de espera. Por enquanto, a entrada é sempre de graça.',
    campos: [{ ...NOME, dica: 'Ex.: Entrada, Oficina da manhã' }, { nome: 'vagas', tipo: 'numero', rotulo: 'Vagas', obrigatorio: true }, { nome: 'descricao', tipo: 'texto', rotulo: 'O que inclui' }] },
  { id: 'quando', icone: 'hora', titulo: 'Hora e portão', descricao: 'Que horas abre e por onde entrar', grupo: 'Para abrir', ajuda: 'A hora aparece grande no ingresso; o portão, no cartão de quem vai.',
    campos: [{ nome: 'abre', tipo: 'hora', rotulo: 'Abre às', dica: 'Ex.: 9h ou 9h30' }, { nome: 'fecha', tipo: 'hora', rotulo: 'Fecha às' }, { nome: 'endereco', tipo: 'texto', rotulo: 'Endereço', dica: 'Rua, número e bairro' }, { nome: 'portao', tipo: 'texto', rotulo: 'Por onde entrar', dica: 'Ex.: Portão B, sem degraus' }] },
  { id: 'arte', icone: 'arte', titulo: 'Arte do ingresso', descricao: 'A cara do evento', grupo: 'Para abrir', ajuda: 'É o desenho que as pessoas veem na lista, na página do evento e no ingresso delas.', campos: [{ nome: 'arte', tipo: 'arte', rotulo: 'Arte' }] },
  { id: 'sobre', icone: 'editar', titulo: 'Sobre o evento', descricao: 'O texto da página', grupo: 'Para abrir', ajuda: 'Duas ou três frases bastam: o que vai acontecer e para quem é.',
    campos: [{ ...NOME }, { nome: 'local', tipo: 'texto', rotulo: 'Lugar', obrigatorio: true }, { nome: 'descricao', tipo: 'longo', rotulo: 'O que vai acontecer' }] },
  { id: 'acessibilidade', icone: 'semDegraus', titulo: 'Para todo mundo participar', descricao: 'Libras, legenda, sem degraus', grupo: 'Para abrir', ajuda: 'Aparece na página e no filtro da busca. Marque só o que já está combinado.',
    campos: [{ nome: 'recursosOferecidos', tipo: 'opcoes', rotulo: 'O que vai ter', opcoes: RECURSOS }, ...DETALHES] },
  { id: 'programacao', icone: 'agenda', titulo: 'Programação', descricao: 'Atividades por dia e hora', grupo: 'O que vai acontecer', lista: 'atividades', novo: 'Nova atividade', fixos: { publicada: true },
    ajuda: 'Vira a tela Hoje de quem tem ingresso, com o que está acontecendo agora.',
    campos: [{ nome: 'titulo', tipo: 'texto', rotulo: 'Nome da atividade', obrigatorio: true }, { nome: 'inicio', tipo: 'momento', rotulo: 'Começa', obrigatorio: true }, { nome: 'fim', tipo: 'momento', rotulo: 'Termina', obrigatorio: true }, { nome: 'salaId', tipo: 'relacao', rotulo: 'Onde', lista: 'salas' }, { nome: 'resumo', tipo: 'longo', rotulo: 'Sobre a atividade' }, { nome: 'recursos', tipo: 'opcoes', rotulo: 'O que vai ter nela', opcoes: RECURSOS.filter(({ valor }) => valor !== 'acesso_sem_degraus') }] },
  { id: 'salas', icone: 'mapa', titulo: 'Salas e lugares', descricao: 'Onde fica cada coisa', grupo: 'O que vai acontecer', lista: 'salas', novo: 'Novo lugar', ajuda: 'Cada atividade pode dizer em que sala é e como chegar sem degraus.',
    campos: [{ ...NOME, dica: 'Ex.: Auditório, Tenda 2' }, { nome: 'local', tipo: 'texto', rotulo: 'Onde fica', dica: 'Ex.: térreo, ao lado da cantina', obrigatorio: true }, { nome: 'acessibilidade', tipo: 'longo', rotulo: 'Como chegar sem degraus' }] },
  { id: 'percursos', icone: 'percurso', titulo: 'Percursos', descricao: 'Distâncias e largada', grupo: 'O que vai acontecer', lista: 'percursos', novo: 'Novo percurso', ajuda: 'Para corrida, caminhada e pedal. Aparece na página do evento.',
    campos: [{ ...NOME, dica: 'Ex.: 5 km' }, { nome: 'largada', tipo: 'texto', rotulo: 'Onde é a largada', obrigatorio: true }, { nome: 'chegada', tipo: 'texto', rotulo: 'Onde é a chegada' }, { nome: 'caminho', tipo: 'opcao', rotulo: 'Como é o caminho', opcoes: [{ valor: 'plano', rotulo: 'Plano' }, { valor: 'com_subidas', rotulo: 'Com subidas' }, { valor: 'terra', rotulo: 'De terra' }] }] },
  { id: 'palestrantes', icone: 'congresso', titulo: 'Palestrantes', descricao: 'Quem fala, com cargo', grupo: 'Quem vai aparecer', lista: 'palestrantes', novo: 'Nova pessoa', ajuda: 'Só coloque quem já confirmou e aceitou aparecer.', campos: [{ ...NOME }, { nome: 'cargo', tipo: 'texto', rotulo: 'O que faz' }] },
  { id: 'patrocinadores', icone: 'apoio', titulo: 'Quem apoia', descricao: 'Marcas que ajudam', grupo: 'Quem vai aparecer', lista: 'patrocinadores', novo: 'Nova marca', ajuda: 'Os nomes aparecem no fim da página do evento.',
    campos: [{ ...NOME }, { nome: 'nivel', tipo: 'opcao', rotulo: 'Tamanho do apoio', opcoes: [{ valor: 'principal', rotulo: 'Principal' }, { valor: 'apoio', rotulo: 'Apoio' }] }, { nome: 'site', tipo: 'texto', rotulo: 'Site', dica: 'Comece com https://' }] },
  { id: 'kit', icone: 'kit', titulo: 'Retirada do kit', descricao: 'Onde e quando pegar', grupo: 'Para quem vai', lista: 'retiradas', novo: 'Novo lugar de retirada', ajuda: 'Camiseta, número, crachá: diga onde e quando pegar antes do dia.',
    campos: [{ nome: 'lugar', tipo: 'texto', rotulo: 'Lugar', obrigatorio: true }, { nome: 'quando', tipo: 'texto', rotulo: 'Quando', dica: 'Ex.: sexta, das 9h às 18h', obrigatorio: true }, { nome: 'semDegraus', tipo: 'sim', rotulo: 'O lugar não tem degraus' }] },
  { id: 'idade', icone: 'pessoa', titulo: 'Idade', descricao: 'A partir de quantos anos', grupo: 'Para quem vai', ajuda: 'Aparece antes de a pessoa pegar o ingresso.', campos: [{ nome: 'idadeMinima', tipo: 'numero', rotulo: 'Idade mínima', dica: 'Deixe vazio se for para todas as idades' }, { nome: 'menorComResponsavel', tipo: 'sim', rotulo: 'Mais novo entra com responsável' }] },
  { id: 'certificado', icone: 'certificado', titulo: 'Certificado', descricao: 'Para quem entrou no evento', grupo: 'Para quem vai', ajuda: 'Quando o evento acaba, quem passou pela entrada abre o certificado no próprio ingresso.', campos: [{ nome: 'horasCertificado', tipo: 'numero', rotulo: 'Quantas horas', dica: 'Deixe vazio para não ter certificado' }] },
];

export const pecaPorId = (id: string): Peca | undefined => PECAS.find((peca) => peca.id === id);
export const GRUPOS = [...new Set(PECAS.map((peca) => peca.grupo))];
