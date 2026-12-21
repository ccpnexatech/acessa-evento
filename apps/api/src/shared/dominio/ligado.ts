/**
 * Um caso de uso com as dependências já ligadas: quem chama passa só os próprios
 * argumentos. As fachadas dos módulos (AcessosServico, OrganizacaoServico...) são
 * feitas disso, e cada caso de uso mora no arquivo do seu assunto.
 */
export type Ligado<Caso, Dependencias> = Caso extends (dependencias: Dependencias, ...argumentos: infer Argumentos) => infer Resultado
  ? (...argumentos: Argumentos) => Resultado
  : never;

/** Liga um caso de uso às dependências do módulo. */
export const ligar = <Dependencias, Argumentos extends unknown[], Resultado>(
  dependencias: Dependencias, caso: (dependencias: Dependencias, ...argumentos: Argumentos) => Resultado,
) => (...argumentos: Argumentos): Resultado => caso(dependencias, ...argumentos);
