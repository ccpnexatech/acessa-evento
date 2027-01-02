/** O que o público vai ver deste evento, mesmo antes de abrir: cada parte com as linhas dela. Regras puras. */
import { reaisCurto } from '../../shared/formato';
import { estaLigado } from './ajustes';
import { diasEscritos, horarioEscrito, horasDoEvento, nomesDosRecursos } from './essenciais';
import { horaDe } from './horas';
import { precoGuardado } from './ingresso';
import { detalheDoItem, itensDa } from './itens';
import type { EventoMontado, Listas, Palestrante, Sala, TipoDeIngresso } from './modelo';
import type { NoRelogio } from './programa';
import { configuracaoDa } from './textos';

const A_DEFINIR = 'Você recebe um aviso quando sair';
export interface LinhaDaPrevia { readonly hora?: string; readonly nome: string; readonly detalhe: string }
export interface ParteDaPrevia { readonly titulo: string; readonly linhas: readonly LinhaDaPrevia[] }

export function resumoDaPrevia(evento: EventoMontado, hoje: string) {
  const { abre, fecha } = horasDoEvento(evento);
  return {
    dia: evento.semDia ? 'Dia a definir' : diasEscritos(evento.inicio, evento.fim, hoje),
    hora: evento.semDia ? A_DEFINIR : horarioEscrito(abre, fecha),
    lugar: evento.semLugar ? 'Lugar a definir' : evento.local,
    rua: evento.semLugar ? A_DEFINIR : evento.transmissao ? 'O endereço aparece no seu ingresso' : evento.endereco ?? '',
  };
}

export function botaoDaPrevia(tipos: readonly TipoDeIngresso[]): string {
  const { reais } = precoGuardado(tipos);
  return tipos.length ? `Quero ir${reais ? `, ${reaisCurto(Number(reais) * 100)}` : ''}` : 'Quero saber quando abrir';
}

export function partesDaPrevia(evento: EventoMontado, listas: Listas, atividades: readonly NoRelogio[]): ParteDaPrevia[] {
  const tem = (peca: string) => evento.pecas.includes(peca);
  const salas = listas.salas as unknown as readonly Sala[];
  const pessoas = listas.palestrantes as unknown as readonly Palestrante[];
  const recursos = nomesDosRecursos(evento.recursosOferecidos);
  const primeiroDia = atividades.filter(({ dia }) => dia === 0).sort((uma, outra) => uma.comeca - outra.comeca);
  const partes: ParteDaPrevia[] = [
    { titulo: 'Para você participar', linhas: (recursos.length ? recursos : ['Ainda não informado']).map((nome) => ({ nome, detalhe: '' })) },
    { titulo: 'Programação', linhas: tem('programacao') ? primeiroDia.map(({ comeca, titulo, salaId }) => ({ hora: horaDe(comeca), nome: titulo, detalhe: salas.find(({ id }) => id === salaId)?.nome ?? '' })) : [] },
    { titulo: 'Quem vai falar', linhas: tem('palestrantes') && estaLigado(evento.ajustes, 'palestrantes', 0, true) ? pessoas.map(({ nome, cargo }) => ({ nome, detalhe: cargo ?? '' })) : [] },
    ...['expositores', 'patrocinadores', 'percursos', 'kit'].filter((peca) => tem(peca) && estaLigado(evento.ajustes, peca, 0, true)).map((peca) => ({
      titulo: configuracaoDa(peca)?.titulo ?? '', linhas: itensDa(peca, listas).map((item) => ({ nome: item.textos[0] ?? '', detalhe: detalheDoItem(item, configuracaoDa(peca)?.campos ?? []) })),
    })),
  ];
  return partes.filter(({ linhas }) => linhas.length);
}
