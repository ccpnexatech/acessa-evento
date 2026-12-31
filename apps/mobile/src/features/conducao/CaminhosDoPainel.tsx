/** Para onde o painel do evento leva, do mais usado ao mais raro. */
import { Bloco, Linha } from '@acessa-evento/ui';
import { quantasPessoas } from './modelo';
import type { EventoConduzido } from './modelo';

export interface Caminhos {
  /** Abre outra tela do painel: pecas, pessoas, numeros, avisos, mudar ou uma peça. */
  readonly onIr: (tela: string) => void;
  readonly onVerPagina: () => void;
  readonly onChegouODia: () => void;
  readonly onFoto: () => void;
}

export function CaminhosDoPainel({ evento, podeMudar, onIr, onVerPagina, onChegouODia, onFoto }: Caminhos & { readonly evento: EventoConduzido; readonly podeMudar: boolean }) {
  return (
    <>
      <Bloco>
        <Linha icone="equipe" titulo="Quem vai" descricao={quantasPessoas(evento.confirmados ?? 0)} onPress={() => onIr('pessoas')} />
        <Linha icone="numeros" titulo="Números" descricao="Como está enchendo" onPress={() => onIr('numeros')} />
        <Linha icone="avisos" titulo="Avisar quem vai" descricao="Um recado para todo mundo" onPress={() => onIr('avisos')} />
      </Bloco>
      <Bloco>
        <Linha icone="organizar" titulo="O que o evento precisa" descricao="Programação, vagas, certificado" onPress={() => onIr('pecas')} />
        <Linha icone="camera" titulo="Foto da capa" onPress={onFoto} />
        <Linha icone="abrirFora" titulo="Ver como as pessoas veem" onPress={onVerPagina} />
      </Bloco>
      <Bloco>
        <Linha icone="hora" titulo="Chegou o dia" descricao="Entradas e leitor de QR" onPress={onChegouODia} />
        {podeMudar ? <Linha icone="agenda" titulo="Mudar o dia ou cancelar" onPress={() => onIr('mudar')} /> : null}
      </Bloco>
    </>
  );
}
