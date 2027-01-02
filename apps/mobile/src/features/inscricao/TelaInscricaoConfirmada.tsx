/** Fim da inscrição: a página inteira comemora. Participar é uma conquista (ADR 0056). */
import { useState } from 'react';
import { BotaoDaAbertura, Conquista } from '@acessa-evento/ui';
import { DesenhoQr } from '../../shared/qr/DesenhoQr';
import type { Ingresso } from './modelo';
import { quandoE } from './quandoAcontece';
import { fraseDaConquista } from './regrasDaInscricao';
import { hojeEm } from './vitrine';

interface Props {
  readonly ingresso: Ingresso;
  readonly onVerIngresso: () => void;
  readonly onFechar: () => void;
}

export function TelaInscricaoConfirmada({ ingresso, onVerIngresso, onFechar }: Props) {
  const [virado, setVirado] = useState(false);
  const pessoa = ingresso.nome ?? 'Seu ingresso';
  return (
    <Conquista titulo={virado ? 'É só mostrar' : fraseDaConquista(ingresso.nome)} texto={virado ? 'O código abre a entrada.' : 'O seu lugar está garantido.'} evento={ingresso.evento} pessoa={pessoa} quando={quandoE(ingresso.evento, hojeEm())}
      virado={virado} codigo={<DesenhoQr valor={ingresso.qr} tamanho={212} rotulo={`QR do ingresso de ${pessoa}. Mostre na entrada.`} />} aoFechar={onFechar}>
      <BotaoDaAbertura cheio branco rotulo={virado ? 'Ir para os ingressos' : 'Ver meu ingresso'} onPress={virado ? onVerIngresso : () => setVirado(true)} />
    </Conquista>
  );
}
