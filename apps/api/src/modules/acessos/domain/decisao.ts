/** Quem entra em qual zona, decidido igual no banco e no leitor sem internet. */
import type { CredencialDoLeitor, Decisao, Excecao, Regra } from './tipos.ts';

/**
 * A mesma regra de `pode_entrar` no banco, para o leitor decidir sem internet:
 * credencial revogada nunca entra; exceção pessoal ganha da regra; zona aberta
 * aceita todos; senão, precisa de regra da categoria valendo agora. Sem zona, é
 * a entrada do evento. O app tem uma cópia desta função, travada pelos mesmos casos de teste.
 */
export function decidir(
  credencial: CredencialDoLeitor,
  zona: { readonly id: string; readonly aberta: boolean } | null | undefined,
  regras: readonly Regra[],
  excecoes: readonly Excecao[],
  quandoMs: number,
): Decisao {
  if (credencial.revogada) return { entra: false, motivo: 'credencial_revogada' };
  if (zona === null) return { entra: true };
  if (zona === undefined) return { entra: false, motivo: 'zona_desconhecida' };
  const excecao = excecoes.find((candidata) => candidata.credencialId === credencial.id && candidata.zonaId === zona.id);
  if (excecao) return excecao.efeito === 'permite' ? { entra: true } : { entra: false, motivo: 'excecao' };
  if (zona.aberta) return { entra: true };
  const vale = regras.some((regra) => regra.zonaId === zona.id && regra.categoria === credencial.categoria
    && (regra.de === null || Date.parse(regra.de) <= quandoMs) && (regra.ate === null || Date.parse(regra.ate) > quandoMs));
  return vale ? { entra: true } : { entra: false, motivo: 'sem_regra' };
}
