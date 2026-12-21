/** Baixa o pacote do evento (lista e chaves) e guarda a cópia no cofre. Sem React. */
import type { Requisitor } from '../api/cliente';
import { lerJson } from '../armazenamento/cofre';
import type { Cofre } from '../armazenamento/cofre';

export interface OndeEstaOPacote {
  readonly requisitar: Requisitor;
  readonly cofre: Cofre;
  /** `acessos` ou `credenciamento`: o pacote vem de `/<modulo>/<slug>/pacote`. */
  readonly modulo: string;
  readonly slug: string;
}

const chaveDoPacote = ({ modulo, slug }: OndeEstaOPacote): string => `${modulo}-${slug}-pacote`;

export const pacoteGuardado = <Pacote>(onde: OndeEstaOPacote): Promise<Pacote | null> => lerJson<Pacote>(onde.cofre, chaveDoPacote(onde));

export async function baixarPacote<Pacote>(onde: OndeEstaOPacote): Promise<Pacote> {
  const respostaHttp = await onde.requisitar<Pacote>('GET', `/${onde.modulo}/${encodeURIComponent(onde.slug)}/pacote`);
  if (!respostaHttp.dados) throw new Error('Resposta vazia do servidor.');
  await onde.cofre.gravar(chaveDoPacote(onde), JSON.stringify(respostaHttp.dados));
  return respostaHttp.dados;
}
