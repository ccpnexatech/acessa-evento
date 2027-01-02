/** Um congresso falso sendo montado e uma API que guarda em memória, para os testes das telas. */
import type { ApiDaMontagem } from './api';
import { LISTAS_VAZIAS } from './modelo';
import type { EventoMontado, NomeDaLista, Registro } from './modelo';

export const CONGRESSO: EventoMontado = {
  slug: 'encontro-2027', nome: 'Encontro de Educação', inicio: '2027-03-13', fim: '2027-03-14', local: 'Centro de Eventos', endereco: 'Avenida Um, 999', papeis: ['dono'],
  publicado: false, demonstracao: false, tipo: 'congresso', arte: 'conversa', situacao: 'confirmado', emConferencia: false, confirmados: 0, vagas: 0,
  abre: '09:00', fecha: '18:00', transmissao: null, semDia: false, semLugar: false, recursosOferecidos: [], pecas: [], ajustes: [],
};
const AS = (hora: string) => `2027-03-13T${hora}:00-03:00`;
export const LISTAS_CHEIAS: Partial<Record<NomeDaLista, readonly Registro[]>> = {
  salas: [{ id: 's1', nome: 'Auditório', local: 'Térreo', acessibilidade: 'Sem degraus', capacidade: 200 }, { id: 's2', nome: 'Sala 1', local: null, acessibilidade: null, capacidade: null }],
  palestrantes: [{ id: 'p1', nome: 'Bruno Lima', cargo: 'Professor', situacao: 'pronto' }, { id: 'p2', nome: 'Carla Dias', cargo: null, situacao: 'falta_convidar' }],
  atividades: [
    { id: 'a1', titulo: 'Abertura', inicio: AS('09:00'), fim: AS('10:00'), salaId: 's1', recursos: ['libras'], quemFala: ['p1'] },
    { id: 'a2', titulo: 'Oficina', inicio: AS('13:00'), fim: AS('14:00'), salaId: 's1', recursos: [], quemFala: [] },
    { id: 'a3', titulo: 'Mesa', inicio: AS('13:00'), fim: AS('14:30'), salaId: 's2', recursos: [], quemFala: ['p1'] },
  ],
  'tipos-ingresso': [{ id: 't1', nome: 'Inteira', precoCentavos: 6000, vagas: 60, modalidade: 'inteira', ocupadas: 10 }, { id: 't2', nome: 'Meia-entrada', precoCentavos: 3000, vagas: 40, modalidade: 'meia', ocupadas: 2 }],
  'itens-da-peca': [{ id: 'c1', peca: 'cupom', primeiro: 'AMIGOS', segundo: '20', terceiro: '50', escolha: 'Todos' }, { id: 'x1', peca: 'expositores', primeiro: 'Cerâmica', segundo: 'A2', terceiro: null, escolha: 'Assinado' }],
  equipe: [{ id: 'm1', nome: 'Joana Reis', contato: 'joana@exemplo.com', papeis: ['credenciamento'], convite: true }],
};

/** Guarda de verdade: criar e mudar aparecem na próxima busca, como na API. */
export function montagemFalsa(evento: Partial<EventoMontado> = {}, listas: Partial<Record<NomeDaLista, readonly Registro[]>> = {}): jest.Mocked<ApiDaMontagem> {
  let guardado: EventoMontado = { ...CONGRESSO, ...evento };
  const guardadas: Record<NomeDaLista, readonly Registro[]> = { ...LISTAS_VAZIAS, ...listas };
  let proximo = 0;
  const api: ApiDaMontagem = {
    evento: async () => guardado,
    alterar: async (_slug, valores) => { guardado = { ...guardado, ...valores }; },
    lista: async (_slug, lista) => guardadas[lista],
    criar: async (_slug, lista, valores) => { const id = `novo${proximo += 1}`; guardadas[lista] = [...guardadas[lista], { id, ...(lista === 'atividades' ? { recursos: [] } : {}), ...valores }]; return id; },
    mudar: async (_slug, lista, id, valores) => { guardadas[lista] = guardadas[lista].map((item) => (item.id === id ? { ...item, ...valores } : item)); },
    tirar: async (_slug, lista, id) => { guardadas[lista] = guardadas[lista].filter((item) => item.id !== id); },
    convidar: async () => undefined, tirarDaEquipe: async () => undefined, avisar: async () => undefined, adiar: async () => undefined,
    abrir: async () => { guardado = { ...guardado, publicado: true }; return 'aberto'; },
    semana: async () => ({ dias: [{ dia: '2027-01-09', novos: 3 }, { dia: '2027-01-10', novos: 4 }], recursos: [{ recurso: 'libras', quantidade: null }], opinioes: [] }),
  };
  return Object.fromEntries(Object.entries(api).map(([nome, funcao]) => [nome, jest.fn(funcao as never)])) as unknown as jest.Mocked<ApiDaMontagem>;
}
