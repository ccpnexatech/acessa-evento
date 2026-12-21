/**
 * Aba Ingresso: QR assinado que funciona sem internet (feature 04,
 * "Mostrar o ingresso sem internet"). Com o QR na tela, o brilho vai ao
 * máximo e volta ao sair; a porta `aumentarBrilho` vem da rota.
 */
import { useEffect, useState } from 'react';
import { AbasEmPilula, Botao, Carregando, EstadoTela, MensagemErro, Tela } from '@acessa-evento/ui';
import { CartaoDoIngresso } from './CartaoDoIngresso';
import { useIngressos } from './ProvedorIngressos';

/** Devolve a função que restaura o brilho anterior. */
export type AumentarBrilho = () => () => void;


interface Props {
  readonly onVerEventos: () => void;
  readonly aumentarBrilho?: AumentarBrilho;
}

export function TelaIngressos({ onVerEventos, aumentarBrilho }: Props) {
  const { ingressos, carregando, offline } = useIngressos();
  const temQr = ingressos.length > 0;
  // Com vários ingressos, um QR por vez: o escolhido nas abas, grande e fácil de ler no portão.
  const [escolhido, setEscolhido] = useState<string | undefined>();

  useEffect(() => {
    if (!temQr || !aumentarBrilho) return undefined;
    return aumentarBrilho();
  }, [temQr, aumentarBrilho]);

  if (carregando && !temQr) {
    return (
      <Tela titulo="Ingresso">
        <Carregando rotulo="Carregando seus ingressos" />
      </Tela>
    );
  }
  if (!temQr) {
    return (
      <Tela titulo="Ingresso">
        {offline ? <MensagemErro tom="info" texto="Sem internet. Não conseguimos conferir seus ingressos agora." /> : null}
        <EstadoTela tipo="vazio" titulo="Você ainda não tem ingresso." texto="Escolha um evento para se inscrever. O ingresso aparece aqui e funciona sem internet." />
        <Botao rotulo="Ver eventos" onPress={onVerEventos} />
      </Tela>
    );
  }
  const mostrado = ingressos.find((ingresso) => ingresso.id === escolhido) ?? ingressos[0];
  return (
    <Tela titulo={ingressos.length === 1 ? 'Ingresso' : 'Ingressos'}>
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
    </Tela>
  );
}

