/** O que a pessoa digita em "Montar meu evento" virando dado: datas, endereço e termos. Regras puras. */
import { semAcento } from '../../shared/texto';

/** "31/12/2026" → "2026-12-31"; data que não existe dá null. */
export function dataIso(texto: string): string | null {
  const partes = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(texto.trim());
  if (!partes) return null;
  const [dia, mes, ano] = [Number(partes[1]), Number(partes[2]), Number(partes[3])];
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  if (data.getUTCFullYear() !== ano || data.getUTCMonth() !== mes - 1 || data.getUTCDate() !== dia) return null;
  return data.toISOString().slice(0, 10);
}

/** Máscara enquanto digita: só números, com as barras no lugar. */
export const mascaraData = (texto: string): string => {
  const digitos = texto.replace(/\D/g, '').slice(0, 8);
  return [digitos.slice(0, 2), digitos.slice(2, 4), digitos.slice(4, 8)].filter(Boolean).join('/');
};

/** Endereço do evento a partir do nome: "Forró Pé de Serra" em 2027 → "forro-pe-de-serra-2027". */
export function slugDoNome(nome: string, ano: string): string {
  const base = semAcento(nome).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50).replace(/-+$/, '');
  return base.includes(ano) ? base : `${base || 'evento'}-${ano}`;
}

/** Mesmas regras da API (organizacao.ts): até 8 termos, de 2 a 30 letras, sem repetir. */
export function termosDoTexto(texto: string): string[] {
  const vistos = new Set<string>();
  for (const parte of texto.split(',')) {
    const limpo = parte.trim().toLocaleLowerCase('pt-BR');
    if (limpo.length >= 2 && limpo.length <= 30) vistos.add(limpo);
  }
  return [...vistos].slice(0, 8);
}
