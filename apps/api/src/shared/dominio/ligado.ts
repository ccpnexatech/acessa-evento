/**
 * Fachada de módulo: cada caso de uso mora no arquivo do seu assunto, como uma
 * função que recebe as dependências primeiro. A fachada liga todos às mesmas
 * dependências, e quem chama (as rotas) passa só os próprios argumentos.
 */
export type CasoDeUso<Dependencias> = (dependencias: Dependencias, ...argumentos: never[]) => unknown;

/** Um caso de uso com as dependências já ligadas. */
export type Ligado<Caso, Dependencias> = Caso extends (dependencias: Dependencias, ...argumentos: infer Argumentos) => infer Resultado
  ? (...argumentos: Argumentos) => Resultado
  : never;

export type Fachada<Casos, Dependencias> = { readonly [Nome in keyof Casos]: Ligado<Casos[Nome], Dependencias> };

/** Liga um caso de uso às dependências do módulo. */
export const ligar = <Dependencias, Argumentos extends unknown[], Resultado>(
  dependencias: Dependencias, caso: (dependencias: Dependencias, ...argumentos: Argumentos) => Resultado,
) => (...argumentos: Argumentos): Resultado => caso(dependencias, ...argumentos);

/** Classe base de uma fachada: `class FeiraServico extends classeDeFachada<Dependencias, typeof CASOS>(CASOS) {}`. */
export function classeDeFachada<Dependencias, Casos extends Record<string, CasoDeUso<Dependencias>>>(casos: Casos) {
  function FachadaLigada(this: Record<string, unknown>, dependencias: Dependencias): void {
    for (const [nome, caso] of Object.entries(casos)) {
      this[nome] = ligar(dependencias, caso as (dependencias: Dependencias, ...argumentos: unknown[]) => unknown);
    }
  }
  return FachadaLigada as unknown as new (dependencias: Dependencias) => Fachada<Casos, Dependencias>;
}
