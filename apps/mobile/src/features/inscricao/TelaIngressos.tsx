/**
 * Aba Ingresso: QR assinado que funciona sem internet (feature 04,
 * "Mostrar o ingresso sem internet"). Com o QR na tela, o brilho vai ao
 * máximo e volta ao sair; a porta `aumentarBrilho` vem da rota.
 */
import { useEffect, useState } from 'react';
import { AbasEmPilula, Carregando, MensagemErro, Tela } from '@acessa-evento/ui';
import { AcoesDoIngresso } from './AcoesDoIngresso';
import type { CaminhosDoIngresso } from './AcoesDoIngresso';
import { CartaoDoIngresso } from './CartaoDoIngresso';
import { SemIngressos } from './SemIngressos';
import { useIngressos } from './ProvedorIngressos';

/** Devolve a função que restaura o brilho anterior. */
export type AumentarBrilho = () => () => void;


interface Props {
  readonly onVerEventos: () => void;
  readonly aumentarBrilho?: AumentarBrilho;
  readonly caminhos?: CaminhosDoIngresso;
  /** Evento cujo ingresso a pessoa pediu para ver; sem ele, abre o próximo. */
  readonly evento?: string;
}

export function TelaIngressos({ onVerEventos, aumentarBrilho, caminhos, evento }: Props) {
  const { ingressos, carregando, offline } = useIngressos();
  const temQr = ingressos.length > 0;
  // Com vários ingressos, um QR por vez: o escolhido nas abas, grande e fácil de ler no portão.
  const [escolhido, setEscolhido] = useState<string | undefined>();

  // Outro "Ver meu ingresso" vale mais do que a aba escolhida antes.
  useEffect(() => setEscolhido(undefined), [evento]);

  useEffect(() => {
    if (!temQr || !aumentarBrilho) return undefined;
    return aumentarBrilho();
  }, [temQr, aumentarBrilho]);

  if (carregando && !temQr) {
    return (
      <Tela titulo="Ingressos">
        <Carregando rotulo="Carregando seus ingressos" />
      </Tela>
    );
  }
  if (!temQr) {
    return <SemIngressos offline={offline} onVerEventos={onVerEventos} />;
  }
  const mostrado = ingressos.find((ingresso) => ingresso.id === escolhido) ?? ingressos.find((ingresso) => ingresso.evento.slug === evento) ?? ingressos[0];
  return (
    <Tela titulo="Ingressos">
      {offline ? <MensagemErro tom="info" texto="Sem internet. Seu ingresso continua valendo." /> : null}
      {ingressos.length > 1 ? (
        <AbasEmPilula
          rotulo="Seus ingressos"
          opcoes={ingressos.map((ingresso) => ({ valor: ingresso.id, rotulo: ingresso.evento.nome }))}
          escolhida={mostrado?.id ?? ''}
          aoEscolher={setEscolhido}
        />
      ) : null}
      {mostrado ? <CartaoDoIngresso key={mostrado.id} ingresso={mostrado} /> : null}
      {mostrado && caminhos ? <AcoesDoIngresso key={`acoes-${mostrado.id}`} ingresso={mostrado} {...caminhos} /> : null}
    </Tela>
  );
}

