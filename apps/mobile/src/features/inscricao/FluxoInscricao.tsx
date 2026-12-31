/**
 * Inscrição em passos (protótipo Z3 a Z5): ingresso → acessibilidade → pagamento → pronto.
 * Este arquivo guarda as escolhas e decide o passo; cada passo mora no seu arquivo,
 * as regras em regrasDaInscricao.ts e o pagamento idempotente em usePagamento.ts.
 */
import { useState } from 'react';
import type { ApiInscricao } from './api';
import { CabecalhoDoPasso } from './CabecalhoDoPasso';
import { EtapaAcessibilidade } from './EtapaAcessibilidade';
import { EtapaIngresso } from './EtapaIngresso';
import { EtapaPagamento } from './EtapaPagamento';
import { TelaInscricaoConfirmada } from './TelaInscricaoConfirmada';
import type { DetalheEvento, Ingresso } from './modelo';
import type { MotivoMeia, RecursoPedido } from './vocabularioDaInscricao';
import { passosDe, fraseDaConquista, erroDoIngresso, pedidoDeInscricao } from './regrasDaInscricao';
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
  const [tipoId, setTipoId] = useState<string | null>(null);
  const [motivo, setMotivo] = useState<MotivoMeia | null>(null);
  const [recursos, setRecursos] = useState<RecursoPedido[]>([]);
  const [pronto, setPronto] = useState<Ingresso | null>(null);
  const tipo = evento.tipos.find((opcao) => opcao.id === tipoId) ?? null;
  // De graça não tem pagamento: o pedido sai no próprio passo da acessibilidade (ADR 0056).
  const passos = passosDe(tipo);
  const aoConcluir = (ingresso: Ingresso) => { setPronto(ingresso); onConcluido(ingresso); };
  const pagamento = usePagamento({ slug: evento.slug, api, gerarChave, aoEsgotar: () => setTipoId(null), aoConcluir });
  // Mudar de passo não muda de tela: o leitor de tela precisa ouvir onde a pessoa está.
  useAnunciarAoMudar(pronto ? `${fraseDaConquista(pronto.nome)} ${evento.nome}` : `Passo ${indice + 1} de ${passos.length}, ${passos[indice]?.nome}`);

  const ir = (destino: number) => { pagamento.setErro(null); setIndice(destino); };
  const escolher = <T,>(definir: (valor: T) => void) => (valor: T) => { definir(valor); pagamento.setErro(null); };
  const continuarDoIngresso = () => { const erro = erroDoIngresso(tipo, motivo); return erro ? pagamento.setErro(erro) : ir(1); };
  const pagar = () => (tipo ? void pagamento.pagar(pedidoDeInscricao({ tipo, motivo, recursos, metodo: pagamento.metodo, cartao: pagamento.cartao })) : ir(0));
  const marcarRecurso = (recurso: RecursoPedido, marcado: boolean) => setRecursos((atual) => (marcado ? [...atual, recurso] : atual.filter((item) => item !== recurso)));

  if (pronto) return <TelaInscricaoConfirmada ingresso={pronto} onVerIngresso={onVerIngresso} />;
  const cabecalho = <CabecalhoDoPasso indice={indice} total={passos.length} evento={evento.nome} aoVoltar={() => (indice === 0 ? onCancelar() : ir(indice - 1))} />;
  if (indice === 0) {
    return <EtapaIngresso cabecalho={cabecalho} tipos={evento.tipos} tipo={tipo} motivo={motivo} erro={pagamento.erro} aoEscolherTipo={escolher(setTipoId)} aoEscolherMotivo={escolher(setMotivo)} aoContinuar={continuarDoIngresso} />;
  }
  if (indice === 1) return <EtapaAcessibilidade cabecalho={cabecalho} recursos={recursos} aoMarcar={marcarRecurso} ultimo={passos.length === 2} enviando={pagamento.enviando} erro={pagamento.erro} aoContinuar={() => (passos.length === 2 ? pagar() : ir(2))} />;
  return <EtapaPagamento cabecalho={cabecalho} tipo={tipo} recursos={recursos.length} metodo={pagamento.metodo} cartao={pagamento.cartao} erro={pagamento.erro} enviando={pagamento.enviando}
    aoTrocarMetodo={pagamento.trocarMetodo} aoDigitarCartao={pagamento.digitarCartao} aoPagar={pagar} />;
}
