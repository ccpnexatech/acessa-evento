/** Validação do que chega pela URL e pelos cabeçalhos da inscrição. */
import { ErroInscricao } from './erro-inscricao.ts';
import type { FiltrosEventos } from './evento.ts';
import { RECURSOS_EVENTO, TIPOS_EVENTO } from './vocabulario.ts';
import type { RecursoEvento, TipoEvento } from './vocabulario.ts';

const SLUG = /^[a-z0-9-]{3,60}$/;
const CHAVE = /^[A-Za-z0-9_-]{16,100}$/;

export function validarSlug(slug: string): string {
  if (!SLUG.test(slug)) throw new ErroInscricao('evento_inexistente', 'Evento não encontrado.');
  return slug;
}

export function validarChave(chave: string | undefined): string {
  if (!chave || !CHAVE.test(chave)) {
    throw new ErroInscricao('chave_invalida', 'Envie o cabeçalho Idempotency-Key com 16 a 100 letras, números, - ou _.');
  }
  return chave;
}

export function filtroRecurso(valor: string | null): RecursoEvento | null {
  if (valor === null || valor === '') return null;
  if (!(RECURSOS_EVENTO as readonly string[]).includes(valor)) throw new ErroInscricao('dados_invalidos', 'Recurso desconhecido.', 'recurso');
  return valor as RecursoEvento;
}

/** Filtros da vitrine, vindos da URL. Valor desconhecido é erro, para o app não mostrar "nada" por engano. */
export function filtrosEventos(consulta: { recurso: string | null; tipo: string | null; busca: string | null }): FiltrosEventos {
  const tipo = consulta.tipo === null || consulta.tipo === '' ? null : consulta.tipo;
  if (tipo !== null && !(TIPOS_EVENTO as readonly string[]).includes(tipo)) throw new ErroInscricao('dados_invalidos', 'Categoria desconhecida.', 'tipo');
  const busca = (consulta.busca ?? '').trim().replace(/\s+/g, ' ').slice(0, 60);
  return { recurso: filtroRecurso(consulta.recurso), tipo: tipo as TipoEvento | null, busca: busca.length >= 2 ? busca : null };
}

/** Pedidos de acessibilidade são apagados 30 dias após o fim do evento (ADR 0012). */
export function dataExpurgo(fimEvento: string): string {
  const data = new Date(`${fimEvento}T00:00:00Z`);
  data.setUTCDate(data.getUTCDate() + 30);
  return data.toISOString().slice(0, 10);
}
