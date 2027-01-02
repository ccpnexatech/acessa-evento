/** Lê um texto colado do WhatsApp, do e-mail ou do site e acha atividades e pessoas. Regras puras, sem adivinhar o que não está escrito. */
import { semAcento } from '../../shared/texto';

export interface AtividadeLida { readonly dia: number; readonly comeca: number; readonly dura: number; readonly titulo: string; readonly sala: string; readonly quemFala: readonly string[] }
export interface PessoaLida { readonly nome: string; readonly cargo: string }

const DIA = /^\s*dia\s*(\d+)/i;
const LINHA = /^\s*(\d{1,2})\s*[h:]\s*(\d{2})?(?:\s*(?:às|as|a|até|-|–|\s)\s*(\d{1,2})\s*[h:]\s*(\d{2})?)?\s*[-–:|]?\s*(.+)$/i;
/** A tabulação é o que vem quando a pessoa copia as linhas de uma planilha. */
const SEPARA = /\s*[,;|\t]\s*|\s+[-–]\s+/;
const PARECE_SALA = /^(sala|audit|lab|teatro|palco|patio|tenda|salao)/;
const minutos = (horas?: string, resto?: string): number => Number(horas ?? 0) * 60 + Number(resto ?? 0);

/** Sem hora de fim, vai até a próxima; se a próxima está longe, dura uma hora. */
function duracao(atividade: AtividadeLida, seguintes: readonly AtividadeLida[]): number {
  if (atividade.dura) return atividade.dura;
  const proximas = seguintes.filter((outra) => outra.dia === atividade.dia && outra.comeca > atividade.comeca).map(({ comeca }) => comeca);
  const espaco = proximas.length ? Math.min(...proximas) - atividade.comeca : 60;
  return espaco > 120 ? 60 : espaco;
}

export function lerProgramacao(texto: string, salas: readonly string[], diaAberto: number): AtividadeLida[] {
  let dia = diaAberto;
  const ehSala = (trecho: string) => salas.some((sala) => semAcento(sala) === semAcento(trecho)) || PARECE_SALA.test(semAcento(trecho));
  const lidas = texto.split('\n').flatMap((linha): AtividadeLida[] => {
    const marca = DIA.exec(linha);
    if (marca) dia = Math.max(0, Number(marca[1]) - 1);
    const partes = marca ? null : LINHA.exec(linha);
    if (!partes) return [];
    const comeca = minutos(partes[1], partes[2]);
    const fim = partes[3] ? minutos(partes[3], partes[4]) : 0;
    const [titulo = '', ...resto] = (partes[5] ?? '').split(SEPARA).filter(Boolean);
    const sala = resto.find(ehSala) ?? '';
    return comeca < 1440 ? [{ dia, comeca, dura: fim > comeca ? fim - comeca : 0, titulo, sala, quemFala: resto.filter((trecho) => trecho !== sala) }] : [];
  });
  return lidas.map((atividade, posicao) => ({ ...atividade, dura: duracao(atividade, lidas.slice(posicao + 1)) }));
}

/** Uma pessoa por linha: nome e, se houver, cargo. */
export const lerPessoas = (texto: string): PessoaLida[] =>
  texto.split('\n').map((linha) => linha.trim().split(SEPARA)).filter(([nome = '']) => nome.trim().length > 1).map(([nome = '', cargo = '']) => ({ nome: nome.trim(), cargo: cargo.trim() }));
