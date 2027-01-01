/**
 * Inscrição em passos (protótipo Z3 a Z5): ingresso → motivo da meia → acessibilidade → pagamento → pronto.
 * Este arquivo guarda as escolhas e decide o passo; cada passo mora no seu arquivo,
 * as regras em regrasDaInscricao.ts e o pagamento idempotente em usePagamento.ts.
 */
import { useState } from 'react';
import type { ApiInscricao } from './api';
import { EtapaAcessibilidade } from './EtapaAcessibilidade';
import { EtapaIngresso } from './EtapaIngresso';
import { EtapaMotivo } from './EtapaMotivo';
import { EtapaPagamento } from './EtapaPagamento';
import { TelaInscricaoConfirmada } from './TelaInscricaoConfirmada';
import type { DetalheEvento, Ingresso } from './modelo';
import type { MotivoMeia, RecursoPedido } from './vocabularioDaInscricao';
import { fraseDaConquista, passosDe, unicoTipo, erroDoPasso, pedidoDeInscricao } from './regrasDaInscricao';
import { topoDoPasso } from './topoDoPasso';
import { usePagamento } from './usePagamento';
import { useAnunciarAoMudar } from '../../shared/hooks/useAnunciarAoMudar';

interface Props {
  readonly evento: DetalheEvento;
  readonly api: ApiInscricao;
  readonly gerarChave: () => string;
  readonly onConcluido: (ingresso: Ingresso) => void;
  readonly onVerIngresso: () => void;
  readonly onCancelar: () => void;
}

export function FluxoInscricao({ evento, api, gerarChave, onConcluido, onVerIngresso, onCancelar }: Props) {
  const [indice, setIndice] = useState(0);
  const [tipoId, setTipoId] = useState<string | null>(() => unicoTipo(evento.tipos)?.id ?? null);
  const [motivo, setMotivo] = useState<MotivoMeia | null>(null);
  const [recursos, setRecursos] = useState<RecursoPedido[]>([]);
  const [pronto, setPronto] = useState<Ingresso | null>(null);
  const tipo = evento.tipos.find((opcao) => opcao.id === tipoId) ?? null;
  // De graça não tem pagamento: o pedido sai no próprio passo da acessibilidade (ADR 0056).
  const passos = passosDe(tipo);
  const aoConcluir = (ingresso: Ingresso) => { setPronto(ingresso); onConcluido(ingresso); };
  const pagamento = usePagamento({ slug: evento.slug, api, gerarChave, aoEsgotar: () => { setTipoId(null); setIndice(0); }, aoConcluir });
  // Mudar de passo não muda de tela: o leitor de tela precisa ouvir onde a pessoa está.
  useAnunciarAoMudar(pronto ? `${fraseDaConquista(pronto.nome)} ${evento.nome}` : `Passo ${indice + 1} de ${passos.length}, ${passos[indice]?.nome}`);

  const ir = (destino: number) => { pagamento.setErro(null); setIndice(destino); };
  const escolher = <T,>(definir: (valor: T) => void) => (valor: T) => { definir(valor); pagamento.setErro(null); };
  const passo = passos[indice]?.id ?? 'ingresso';
  const ultimo = indice === passos.length - 1;
  const continuar = () => { const erro = erroDoPasso(passo, { tipo, motivo }); return erro ? pagamento.setErro(erro) : ultimo ? pagar() : ir(indice + 1); };
  const pagar = () => (tipo ? void pagamento.pagar(pedidoDeInscricao({ tipo, motivo, recursos, metodo: pagamento.metodo, cartao: pagamento.cartao })) : ir(0));
  const marcarRecurso = (recurso: RecursoPedido, marcado: boolean) => setRecursos((atual) => (marcado ? [...atual, recurso] : atual.filter((item) => item !== recurso)));

  if (pronto) return <TelaInscricaoConfirmada ingresso={pronto} onVerIngresso={onVerIngresso} onFechar={onCancelar} />;
  const topo = topoDoPasso(indice, () => (indice === 0 ? onCancelar() : ir(indice - 1)));
  const comum = { topo, tipo, erro: pagamento.erro, aoContinuar: continuar };
  if (passo === 'ingresso') return <EtapaIngresso {...comum} evento={evento} aoEscolherTipo={escolher(setTipoId)} />;
  if (passo === 'motivo') return <EtapaMotivo {...comum} motivo={motivo} aoEscolher={escolher(setMotivo)} />;
  if (passo === 'acessibilidade') return <EtapaAcessibilidade {...comum} recursos={recursos} aoMarcar={marcarRecurso} ultimo={ultimo} enviando={pagamento.enviando} />;
  return <EtapaPagamento topo={topo} evento={evento} tipo={tipo} recursos={recursos.length} metodo={pagamento.metodo} cartao={pagamento.cartao} erro={pagamento.erro} enviando={pagamento.enviando}
    aoTrocarMetodo={pagamento.trocarMetodo} aoDigitarCartao={pagamento.digitarCartao} aoPagar={pagar} />;
}
