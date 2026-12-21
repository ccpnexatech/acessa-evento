/** Validação das regras de zona, da emissão de credencial, das exceções e da conferência. */
import { CATEGORIAS } from '../../cadastros/domain/catalogo.ts';
import type { Categoria } from '../../cadastros/domain/catalogo.ts';
import { instante, invalido, objeto, texto } from './campos.ts';
import type { Regra } from './tipos.ts';

/** Regras de uma zona, enviadas inteiras: a lista substitui a anterior. */
export function validarRegras(corpo: unknown): Omit<Regra, 'zonaId'>[] {
  const lista = objeto(corpo)['regras'];
  if (!Array.isArray(lista) || lista.length > CATEGORIAS.length) throw invalido('Regras: envie a lista de categorias que entram na zona.');
  const vistas = new Set<string>();
  return lista.map((bruta: unknown) => {
    const regra = objeto(bruta);
    const categoria = regra['categoria'];
    if (typeof categoria !== 'string' || !(CATEGORIAS as readonly string[]).includes(categoria)) throw invalido('Categoria: escolha uma das opções.');
    if (vistas.has(categoria)) throw invalido('Categoria: cada categoria aparece uma vez só por zona.');
    vistas.add(categoria);
    const [de, ate] = [instante(regra['de'], 'Entra a partir de'), instante(regra['ate'], 'Entra até')];
    if (de && ate && de >= ate) throw invalido('Entra até: precisa ser depois do início da janela.');
    return { categoria: categoria as Categoria, de, ate };
  });
}

/** Categorias que a organização emite à mão. Congressista nasce do ingresso; expositor, do contrato. */
export const CATEGORIAS_EMITIDAS = CATEGORIAS.filter((categoria) => categoria !== 'congressista');

export function validarEmissao(corpo: unknown): { emailBruto: unknown; categoria: Categoria } {
  const campos = objeto(corpo);
  const categoria = campos['categoria'];
  if (typeof categoria !== 'string' || !(CATEGORIAS_EMITIDAS as readonly string[]).includes(categoria)) {
    throw invalido('Categoria: escolha uma das opções. Congressista recebe a credencial ao se inscrever.');
  }
  return { emailBruto: campos['email'], categoria: categoria as Categoria };
}

export const validarMotivo = (corpo: unknown): string => texto(objeto(corpo)['motivo'], 'Motivo', 3, 200);

export function validarExcecao(corpo: unknown): { efeito: 'permite' | 'nega'; motivo: string } {
  const campos = objeto(corpo);
  if (campos['efeito'] !== 'permite' && campos['efeito'] !== 'nega') throw invalido('Efeito: escolha liberar ou barrar.');
  return { efeito: campos['efeito'], motivo: texto(campos['motivo'], 'Motivo', 3, 200) };
}

export function validarConferencia(corpo: unknown): 'confirmada' | 'recusada' {
  const resultado = objeto(corpo)['resultado'];
  if (resultado !== 'confirmada' && resultado !== 'recusada') throw invalido('Resultado: informe se o documento foi apresentado.');
  return resultado;
}
