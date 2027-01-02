/** Um ingresso aberto: o bilhete vira e mostra o código. Cancelado ou já passado, mostra o que aconteceu e o que fazer. */
import { useEffect } from 'react';
import { View } from 'react-native';
import { Anima, Aviso, IngressoAberto, IngressoQueAbre, MensagemErro, Tela } from '@acessa-evento/ui';
import { AcoesDoIngresso } from './AcoesDoIngresso';
import type { CaminhosDoIngresso } from './AcoesDoIngresso';
import { CodigoDeEntrada } from './CodigoDeEntrada';
import { IngressoCancelado } from './IngressoCancelado';
import { IngressoUsado } from './IngressoUsado';
import type { Ingresso } from './modelo';
import { bilheteDoEvento } from '../../shared/evento/bilhete';
import { useFecharVirando } from './useFecharVirando';

/** Devolve a função que restaura o brilho anterior. */
export type AumentarBrilho = () => () => void;

interface Props {
  readonly ingresso: Ingresso;
  readonly hoje: string;
  readonly offline: boolean;
  /** Onde o bilhete estava na lista quando a pessoa tocou. */
  readonly deOnde?: number | undefined;
  readonly aumentarBrilho?: AumentarBrilho;
  readonly caminhos?: CaminhosDoIngresso;
  readonly onFechar: () => void;
  readonly onVerEventos: () => void;
}

export function IngressoEmUso({ ingresso, hoje, offline, deOnde, aumentarBrilho, caminhos, onFechar, onVerEventos }: Props) {
  const { nome, arte, tipo, fim, situacao } = ingresso.evento;
  const vale = situacao !== 'cancelado' && fim >= hoje;
  const { aberto, fechar } = useFecharVirando(onFechar);
  useEffect(() => (vale ? aumentarBrilho?.() : undefined), [vale, aumentarBrilho]);
  if (situacao === 'cancelado') return <IngressoCancelado ingresso={ingresso} hoje={hoje} onVoltar={onFechar} onVerEventos={onVerEventos} {...(caminhos ? { caminhos } : {})} />;
  if (!vale) return <IngressoUsado ingresso={ingresso} hoje={hoje} onVoltar={onFechar} {...(caminhos ? { caminhos } : {})} />;
  return (
    <Tela titulo={nome} capa={<View />} voltar={fechar} rotuloVoltar="Fechar o ingresso" naAba>
      {offline ? <MensagemErro tom="info" texto="Sem internet. Seu ingresso continua valendo." /> : null}
      {situacao === 'adiado' ? <Aviso tom="aviso" titulo="Mudou de dia">O ingresso já vale para o novo dia.</Aviso> : null}
      <IngressoQueAbre bilhete={bilheteDoEvento(ingresso.evento, hoje)} aberto={aberto} deOnde={deOnde}>
        <IngressoAberto nome={nome} arte={arte} tipo={tipo} alturaDaArte={190} altura={530} testID="ingresso-aberto"><CodigoDeEntrada ingresso={ingresso} lado={262} /></IngressoAberto>
      </IngressoQueAbre>
      {caminhos && aberto ? <Anima jeito="depoisDeVirar"><AcoesDoIngresso ingresso={ingresso} {...caminhos} /></Anima> : null}
    </Tela>
  );
}
