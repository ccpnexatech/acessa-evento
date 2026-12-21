/** Conferência de cada passo de "Montar meu evento", com as mesmas regras da API. */
import { dataIso } from './campos';
import type { RascunhoEvento } from './modelo';

export type Erros = Partial<Record<keyof RascunhoEvento, string>>;

export function errosDaOrganizacao(rascunho: RascunhoEvento): Erros {
  if (rascunho.organizacaoId) return {};
  const nome = rascunho.nomeOrganizacao.trim();
  return nome.length < 2 ? { nomeOrganizacao: 'Escreva o nome da organização, com 2 letras ou mais.' } : {};
}

export function errosDoEvento(rascunho: RascunhoEvento, hoje: string): Erros {
  const erros: Erros = {};
  if (rascunho.nome.trim().length < 3) erros.nome = 'Escreva o nome do evento, com 3 letras ou mais.';
  if (!rascunho.tipo) erros.tipo = 'Escolha uma categoria.';
  const inicio = dataIso(rascunho.inicio);
  const fim = dataIso(rascunho.fim);
  if (!inicio) erros.inicio = 'Use o formato dia/mês/ano, como 15/03/2027.';
  else if (inicio < hoje) erros.inicio = 'O primeiro dia já passou.';
  if (!fim) erros.fim = 'Use o formato dia/mês/ano, como 16/03/2027.';
  else if (inicio && fim < inicio) erros.fim = 'O último dia vem depois do primeiro.';
  if (!rascunho.local.trim()) erros.local = 'Diga a cidade ou o local.';
  return erros;
}
