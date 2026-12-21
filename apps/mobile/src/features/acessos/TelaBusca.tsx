/** Busca pelo nome, para quem chega sem o QR. */
import { useState } from 'react';
import { CampoTexto, Tela, Texto } from '@acessa-evento/ui';
import { PessoaEncontrada } from './PessoaEncontrada';
import { useLeitor } from './ProvedorLeitor';
import { buscarCredencial } from './explicacao';
import type { Credencial } from './modelo';
import { contagemDaBusca } from '../../shared/portao/busca';

interface Props {
  readonly onEscolher: (credencial: Credencial) => void;
  readonly onVoltar: () => void;
}

export function TelaBusca({ onEscolher, onVoltar }: Props) {
  const { pacote } = useLeitor();
  const [termo, setTermo] = useState('');
  const achados = pacote ? buscarCredencial(pacote, termo) : [];
  const contagem = contagemDaBusca(termo, achados.length);
  return (
    <Tela titulo="Buscar pelo nome" voltar={onVoltar}>
      <CampoTexto rotulo="Nome da pessoa" placeholder="Digite pelo menos 2 letras" value={termo} onChangeText={setTermo} autoCorrect={false} />
      {contagem ? <Texto variante="corpoGrande" tom="suave" accessibilityLiveRegion="polite">{contagem}</Texto> : null}
      {achados.map((achado) => <PessoaEncontrada key={achado.id} credencial={achado} aoEscolher={() => onEscolher(achado)} />)}
    </Tela>
  );
}
