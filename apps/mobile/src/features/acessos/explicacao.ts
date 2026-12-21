/** O que a equipe lê quando a leitura não libera, e a busca por nome. Regras puras. */
import { NOME_DA_CATEGORIA } from '../../shared/portao/rotulos';
import { semAcento } from '../../shared/texto';
import type { Credencial, PacoteAcessos, ResultadoLeitura } from './modelo';

/** O que a equipe lê na tela quando a leitura não libera. Texto, não só cor. */
export function explicar(resultado: Exclude<ResultadoLeitura, { tipo: 'liberado' | 'repetido' }>): { titulo: string; oQueFazer: string } {
  if (resultado.tipo === 'negado') {
    if (resultado.motivo === 'credencial_revogada') return { titulo: 'Credencial cancelada', oQueFazer: 'Encaminhe à organização.' };
    if (resultado.motivo === 'excecao') return { titulo: 'Não entra aqui', oQueFazer: 'A organização barrou esta pessoa nesta área. Encaminhe à coordenação.' };
    if (resultado.motivo === 'zona_desconhecida') return { titulo: 'Ponto desatualizado', oQueFazer: 'Sincronize este aparelho com internet e leia de novo.' };
    return { titulo: 'Não entra aqui', oQueFazer: `${NOME_DA_CATEGORIA[resultado.credencial.categoria] ?? 'Esta categoria'} não tem acesso a esta área.` };
  }
  if (resultado.motivo === 'vencido') return { titulo: 'QR vencido', oQueFazer: 'Peça para a pessoa abrir o app com internet e mostrar o QR de novo.' };
  if (resultado.motivo === 'outro_evento') return { titulo: 'QR de outro evento', oQueFazer: 'Confira se a pessoa abriu o ingresso deste evento.' };
  if (resultado.motivo === 'desconhecida') return { titulo: 'Fora da lista deste aparelho', oQueFazer: 'Sincronize com internet e leia de novo, ou busque pelo nome.' };
  return { titulo: 'QR não reconhecido', oQueFazer: 'Peça o QR do Acessa Evento, ou busque a pessoa pelo nome.' };
}

/** Busca por nome, sem acento, a partir de 2 letras; no máximo 30 resultados. */
export function buscarCredencial(pacote: PacoteAcessos, termo: string): Credencial[] {
  const procurado = semAcento(termo.trim());
  if (procurado.length < 2) return [];
  return pacote.credenciais.filter((credencial) => !credencial.revogada && semAcento(credencial.nome).includes(procurado)).slice(0, 30);
}
