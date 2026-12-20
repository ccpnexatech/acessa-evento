/**
 * Decisão de cada leitura, pura: com o pacote baixado e as leituras que este
 * aparelho já fez, diz "pode entrar", "já entrou", "não entra aqui" ou "QR não
 * reconhecido", sem internet.
 */
import { lerToken } from '../../shared/portao/token';
import type { Verificador } from '../../shared/portao/token';
import type { Credencial, LeituraLocal, PacoteAcessos, Ponto, ResultadoLeitura } from './modelo';
import { decidir } from './regra';

/** Primeira entrada liberada conhecida neste lugar (evento ou zona), só em pontos de entrada única. */
function entradaAnterior(credencial: Credencial, ponto: Ponto, pacote: PacoteAcessos, locais: readonly LeituraLocal[]): { em: string; onde: string } | null {
  const pontos = new Map(pacote.pontos.map((cada) => [cada.id, cada]));
  const candidatos = locais
    .filter((local) => local.credencialId === credencial.id && local.resultado === 'liberado' && local.sentido === 'entrada')
    .flatMap((leituraLocal) => {
      const pontoDaLeitura = pontos.get(leituraLocal.pontoId);
      return pontoDaLeitura && pontoDaLeitura.modo === 'entrada_unica' && pontoDaLeitura.zonaId === ponto.zonaId ? [{ em: leituraLocal.feitoEm, onde: pontoDaLeitura.nome }] : [];
    });
  // O que o servidor já sabia vale para a entrada do evento; das zonas, o aparelho só conhece as próprias leituras.
  if (ponto.zonaId === null && credencial.entrada) candidatos.push({ em: credencial.entrada.em, onde: credencial.entrada.portao });
  return candidatos.sort((primeiro, segundo) => primeiro.em.localeCompare(segundo.em))[0] ?? null;
}

export function avaliarCredencial(credencial: Credencial, ponto: Ponto, pacote: PacoteAcessos, locais: readonly LeituraLocal[], agoraMs: number): ResultadoLeitura {
  const zona = ponto.zonaId === null ? null : pacote.zonas.find((candidata) => candidata.id === ponto.zonaId);
  const decisao = decidir(credencial, zona, pacote.regras, pacote.excecoes, agoraMs);
  if (!decisao.entra) return { tipo: 'negado', credencial, motivo: decisao.motivo };
  if (ponto.modo === 'entrada_unica') {
    const anterior = entradaAnterior(credencial, ponto, pacote, locais);
    if (anterior) return { tipo: 'repetido', credencial, anterior };
  }
  // Meia-entrada ainda não conferida aparece na entrada do evento, que é onde o documento é pedido.
  const meia = ponto.zonaId === null ? pacote.meias.find((pedido) => pedido.credencialId === credencial.id && pedido.resultado === null) ?? null : null;
  return { tipo: 'liberado', credencial, meia };
}

export function avaliarLeitura(texto: string, ponto: Ponto, pacote: PacoteAcessos, verificador: Verificador, locais: readonly LeituraLocal[], agoraMs: number): ResultadoLeitura {
  const lido = lerToken(texto, verificador, pacote.evento.id, Math.floor(agoraMs / 1000));
  if (!lido.ok) return { tipo: 'invalido', motivo: lido.motivo };
  const { i: ingressoId, c: credencialId } = lido.conteudo;
  const credencial = pacote.credenciais.find((candidata) => (credencialId ? candidata.id === credencialId : candidata.ingressoId === ingressoId && !candidata.revogada))
    ?? pacote.credenciais.find((candidata) => candidata.ingressoId === ingressoId);
  // Assinatura confere, mas a lista deste aparelho não tem a credencial: falta sincronizar.
  if (!credencial) return { tipo: 'invalido', motivo: 'desconhecida' };
  return avaliarCredencial(credencial, ponto, pacote, locais, agoraMs);
}
