/** Busca pelo nome, para quem chega sem o ingresso no celular. */
import { useState } from 'react';
import { CampoTexto, Tela, Texto } from '@acessa-evento/ui';
import { ParticipanteEncontrado } from './ParticipanteEncontrado';
import { useCredenciamento } from './ProvedorCredenciamento';
import { buscarPorNome } from './entradas';
import type { Participante } from './modelo';
import { quando } from '../../shared/formato';
import { contagemDaBusca } from '../../shared/portao/busca';

interface Props {
  readonly onEscolher: (participante: Participante) => void;
  readonly onVoltar: () => void;
  readonly agora: number;
}

export function TelaBusca({ onEscolher, onVoltar, agora }: Props) {
  const { pacote, primeiraEntrada } = useCredenciamento();
  const [termo, setTermo] = useState('');
  const achados = pacote ? buscarPorNome(pacote, termo) : [];
  const contagem = contagemDaBusca(termo, achados.length);
  const jaEntrou = (ingressoId: string) => {
    const entrada = primeiraEntrada(ingressoId);
    return entrada ? quando(entrada.em, agora) : null;
  };
  return (
    <Tela titulo="Buscar pelo nome" voltar={onVoltar}>
      <CampoTexto rotulo="Nome do participante" placeholder="Digite pelo menos 2 letras" value={termo} onChangeText={setTermo} autoCorrect={false} />
      {contagem ? <Texto variante="corpoGrande" tom="suave" accessibilityLiveRegion="polite">{contagem}</Texto> : null}
      {achados.map((achado) => <ParticipanteEncontrado key={achado.ingressoId} participante={achado} jaEntrou={jaEntrou(achado.ingressoId)} aoEscolher={() => onEscolher(achado)} />)}
    </Tela>
  );
}
