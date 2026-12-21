import { ErroHttp } from './tipos.ts';
import type { Manipulador, Metodo } from './tipos.ts';
import { casar } from './casar.ts';

/**
 * Roteador mínimo por método + caminho, com parâmetros no formato `:nome`
 * (ex.: `/eventos/:slug/agenda`). Cada módulo registra as próprias rotas
 * (Open/Closed: novos módulos não alteram este arquivo).
 */
export interface Rota {
  readonly manipulador: Manipulador;
  readonly parametros: Readonly<Record<string, string>>;
}

interface Padrao {
  readonly texto: string;
  readonly partes: readonly string[];
  readonly metodos: Map<Metodo, Manipulador>;
}

const partes = (caminho: string): string[] => caminho.split('/').filter(Boolean);
const quantosParametros = (padrao: Padrao): number => padrao.partes.filter((parte) => parte.startsWith(':')).length;

export class Roteador {
  readonly #padroes: Padrao[] = [];

  registrar(metodo: Metodo, caminho: string, manipulador: Manipulador): this {
    let padrao = this.#padroes.find((candidato) => candidato.texto === caminho);
    if (!padrao) {
      padrao = { texto: caminho, partes: partes(caminho), metodos: new Map() };
      // Rotas sem parâmetro vêm antes: /eventos/novo vence /eventos/:slug.
      this.#padroes.push(padrao);
      this.#padroes.sort((primeiro, segundo) => quantosParametros(primeiro) - quantosParametros(segundo));
    }
    if (padrao.metodos.has(metodo)) throw new Error(`Rota duplicada: ${metodo} ${caminho}`);
    padrao.metodos.set(metodo, manipulador);
    return this;
  }

  resolver(metodo: Metodo, caminho: string): Rota {
    const pedaços = partes(caminho);
    for (const padrao of this.#padroes) {
      const parametros = casar(padrao.partes, pedaços);
      if (!parametros) continue;
      const manipulador = padrao.metodos.get(metodo);
      if (!manipulador) {
        throw new ErroHttp(405, 'metodo_nao_permitido', `Use ${[...padrao.metodos.keys()].join(', ')} neste endereço.`);
      }
      return { manipulador, parametros };
    }
    throw new ErroHttp(404, 'rota_inexistente', 'Este endereço não existe.');
  }
}
