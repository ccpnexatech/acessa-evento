/**
 * Ingressos (ADR 0058): os bilhetes de hoje, os que vêm depois e os que já
 * passaram. Tocar num bilhete abre o código, com o brilho da tela no máximo
 * (feature 04); a porta `aumentarBrilho` vem da rota.
 */
import { useEffect, useState } from 'react';
import { Carregando, MensagemErro, Tela } from '@acessa-evento/ui';
import type { CaminhosDoIngresso } from './AcoesDoIngresso';
import { ingressosPorMomento } from './eventoDaVez';
import { GrupoDeIngressos } from './GrupoDeIngressos';
import { IngressoEmUso } from './IngressoEmUso';
import type { AumentarBrilho } from './IngressoEmUso';
import { useIngressos } from './ProvedorIngressos';
import { SemIngressos } from './SemIngressos';
import { hojeEm } from './vitrine';

export type { AumentarBrilho } from './IngressoEmUso';

interface Props {
  readonly onVerEventos: () => void;
  readonly aumentarBrilho?: AumentarBrilho;
  readonly caminhos?: CaminhosDoIngresso;
  /** Evento cujo ingresso a pessoa pediu para ver. */
  readonly evento?: string;
  readonly hoje?: string;
}

export function TelaIngressos({ onVerEventos, aumentarBrilho, caminhos, evento, hoje = hojeEm() }: Props) {
  const { ingressos, carregando, offline } = useIngressos();
  const [aberto, setAberto] = useState<{ readonly id: string; readonly deOnde?: number | undefined } | null>(null);
  // "Ver meu ingresso" em outra tela abre direto o código daquele evento.
  useEffect(() => setAberto(evento ? { id: evento } : null), [evento]);
  if (carregando && !ingressos.length) return <Tela titulo="Ingressos"><Carregando rotulo="Carregando seus ingressos" /></Tela>;
  if (!ingressos.length) return <SemIngressos offline={offline} onVerEventos={onVerEventos} />;
  const emUso = ingressos.find((ingresso) => ingresso.evento.slug === aberto?.id || ingresso.id === aberto?.id);
  if (emUso) return <IngressoEmUso key={emUso.id} ingresso={emUso} hoje={hoje} offline={offline} deOnde={aberto?.deOnde} onFechar={() => setAberto(null)} onVerEventos={onVerEventos} {...(aumentarBrilho ? { aumentarBrilho } : {})} {...(caminhos ? { caminhos } : {})} />;
  return (
    <Tela titulo="Ingressos">
      {offline ? <MensagemErro tom="info" texto="Sem internet. Seu ingresso continua valendo." /> : null}
      {ingressosPorMomento(ingressos, hoje).map((grupo) => <GrupoDeIngressos key={grupo.titulo} {...grupo} hoje={hoje} onAbrir={(id, deOnde) => setAberto({ id, deOnde })} />)}
    </Tela>
  );
}
