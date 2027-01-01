/** O código de entrada das contas de exemplo do servidor de teste. Fora de AMBIENTE=teste, impede a API de subir. */
import type { Ambiente, Variaveis } from './config-tipos.ts';

export function lerCodigoDeTeste(env: Variaveis, ambiente: Ambiente, erros: string[]): string | undefined {
  const codigo = env['CODIGO_DE_TESTE'];
  if (!codigo) return undefined;
  if (ambiente !== 'teste') erros.push('CODIGO_DE_TESTE só é permitido com AMBIENTE=teste');
  if (!/^\d{6}$/.test(codigo)) erros.push('CODIGO_DE_TESTE precisa ter 6 números');
  return codigo;
}
