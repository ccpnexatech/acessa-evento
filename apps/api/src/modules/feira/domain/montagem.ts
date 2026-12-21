/** Montagem do estande: o que o expositor envia e a análise da organização. */
import { dadosInvalidos } from '../../../shared/dominio/erro.ts';
import { validarCampos } from '../../cadastros/domain/campos.ts';
import type { Campos } from '../../cadastros/domain/campos.ts';

const CAMPOS_MONTAGEM: Campos = {
  tipo: { tipo: 'opcao', rotulo: 'Tipo de montagem', opcoes: ['basica', 'montadora_propria', 'estande_diferente'], obrigatorio: true },
  montadora: { tipo: 'texto', rotulo: 'Montadora', max: 120 },
  projetoUrl: { tipo: 'url', rotulo: 'Projeto' },
  artRrt: { tipo: 'texto', rotulo: 'ART ou RRT', max: 40 },
  termoAceito: { tipo: 'booleano', rotulo: 'Termo de responsabilidade' },
};

export interface DadosMontagem {
  readonly tipo: string;
  readonly montadora: string | null;
  readonly projetoUrl: string | null;
  readonly artRrt: string | null;
  readonly termoAceito: boolean;
}

export function validarMontagem(corpo: unknown): DadosMontagem {
  const valores = validarCampos(CAMPOS_MONTAGEM, corpo, 'criar');
  const basica = valores['tipo'] === 'basica';
  // Montagem básica é a da feira: não tem montadora, projeto nem termo.
  const texto = (campo: string) => (basica ? null : (valores[campo] as string | undefined) ?? null);
  return {
    tipo: valores['tipo'] as string,
    montadora: texto('montadora'),
    projetoUrl: texto('projetoUrl'),
    artRrt: texto('artRrt'),
    termoAceito: !basica && valores['termoAceito'] === true,
  };
}

export function validarAnalise(corpo: unknown): { aprovar: boolean; observacao: string | null } {
  const campos = (corpo ?? {}) as Record<string, unknown>;
  if (typeof campos['aprovar'] !== 'boolean') throw dadosInvalidos('Decisão: informe se a montagem foi aprovada.');
  const observacao = typeof campos['observacao'] === 'string' ? campos['observacao'].trim() : '';
  if (observacao.length > 500) throw dadosInvalidos('Observação: use até 500 letras.');
  // Recusar sem dizer o que corrigir deixa o expositor sem saída.
  if (!campos['aprovar'] && observacao.length < 3) throw dadosInvalidos('Observação: diga o que precisa ser corrigido.');
  return { aprovar: campos['aprovar'], observacao: observacao || null };
}
