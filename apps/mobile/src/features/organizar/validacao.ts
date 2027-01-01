/** Conferência de cada passo de "Montar meu evento", com as mesmas regras da API. */
import { horaLida } from '../../shared/evento/datas';
import { dataIso } from './campos';
import type { RascunhoEvento } from './modelo';

export type Erros = Partial<Record<keyof RascunhoEvento | 'capaUrl' | 'capaDescricao', string>>;

export function errosDaOrganizacao(rascunho: RascunhoEvento): Erros {
  if (rascunho.organizacaoId) return {};
  const nome = rascunho.nomeOrganizacao.trim();
  return nome.length < 2 ? { nomeOrganizacao: 'Escreva quem organiza, com 2 letras ou mais.' } : {};
}

export const errosDasVagas = ({ vagas }: RascunhoEvento): Erros => (Number(vagas) >= 1 ? {} : { vagas: 'Diga quantas pessoas cabem.' });

export function errosDoEvento(rascunho: RascunhoEvento, hoje: string): Erros {
  const erros: Erros = {};
  if (rascunho.nome.trim().length < 3) erros.nome = 'Escreva o nome do evento, com 3 letras ou mais.';
  if (!rascunho.tipo) erros.tipo = 'Escolha que tipo de evento é.';
  const inicio = dataIso(rascunho.inicio);
  const fim = rascunho.fim.trim() ? dataIso(rascunho.fim) : inicio;
  if (!inicio) erros.inicio = 'Use o formato dia/mês/ano, como 15/03/2027.';
  else if (inicio < hoje) erros.inicio = 'Esse dia já passou.';
  if (rascunho.fim.trim() && !fim) erros.fim = 'Use o formato dia/mês/ano, como 16/03/2027.';
  else if (inicio && fim && fim < inicio) erros.fim = 'O último dia vem depois do primeiro.';
  for (const campo of ['abre', 'fecha'] as const) if (rascunho[campo].trim() && !horaLida(rascunho[campo])) erros[campo] = 'Escreva a hora, como 9h ou 9h30.';
  if (!rascunho.local.trim()) erros.local = 'Diga onde vai ser.';
  return erros;
}
