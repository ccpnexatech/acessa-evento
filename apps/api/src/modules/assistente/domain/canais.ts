/** Os canais de atendimento humano que o assistente oferece no fim (1 a 6). Puro. */
import { objeto, texto } from './campos.ts';
import { ErroGrafo } from './tipos.ts';
import type { Canal } from './tipos.ts';

const TIPOS = ['telefone', 'whatsapp', 'email', 'balcao'];

export function validarCanais(brutos: unknown): Canal[] {
  if (!Array.isArray(brutos) || brutos.length === 0 || brutos.length > 6) throw new ErroGrafo('Informe de 1 a 6 canais de atendimento.');
  return brutos.map((bruto: unknown, posicao) => {
    const onde = `Canal ${posicao + 1}`;
    if (!objeto(bruto) || !TIPOS.includes(bruto['tipo'] as string)) throw new ErroGrafo(`${onde}: tipo inválido.`);
    const tipo = bruto['tipo'] as Canal['tipo'];
    const valor = texto(bruto['valor'], onde, 120);
    if (tipo === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) throw new ErroGrafo(`${onde}: e-mail inválido.`);
    if ((tipo === 'telefone' || tipo === 'whatsapp') && !/^\+?[0-9 ()-]{8,20}$/.test(valor)) throw new ErroGrafo(`${onde}: telefone inválido.`);
    return { tipo, rotulo: texto(bruto['rotulo'], onde, 60), valor };
  });
}
