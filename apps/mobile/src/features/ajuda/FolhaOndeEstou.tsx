/** "Onde você está?": a equipe recebe o lugar, o nome e o que ajuda a pessoa. */
import { useState } from 'react';
import { CampoTexto, FolhaQueSobe, GradeDeOpcoes, Texto } from '@acessa-evento/ui';
import { OUTRO_LUGAR } from '../../shared/chamados/tipos';

interface Props {
  readonly lugares: readonly string[];
  /** "Libras, Legenda"; vazio quando a pessoa não marcou nada. */
  readonly ajudas: string;
  readonly enviando: boolean;
  readonly erro: string | null;
  readonly onChamar: (lugar: string) => void;
  readonly onFechar: () => void;
}

export function FolhaOndeEstou({ lugares, ajudas, enviando, erro, onChamar, onFechar }: Props) {
  const [lugar, setLugar] = useState<string | null>(null);
  const [detalhe, setDetalhe] = useState('');
  const [faltou, setFaltou] = useState(false);
  const opcoes = [...lugares, OUTRO_LUGAR].map((nome) => ({ valor: nome, rotulo: nome }));
  return (
    <FolhaQueSobe titulo="Onde você está?" onFechar={onFechar} botao="Chamar" carregando={enviando} erro={erro ?? (faltou && !lugar ? 'Escolha um lugar.' : null)} aoConfirmar={() => (lugar ? onChamar(lugar === OUTRO_LUGAR && detalhe.trim().length > 1 ? detalhe.trim() : lugar) : setFaltou(true))}>
      <GradeDeOpcoes cinza rotulo="Onde você está?" opcoes={opcoes} escolhida={lugar} aoEscolher={setLugar} />
      {lugar === OUTRO_LUGAR ? <CampoTexto cinza rotulo="O que tem por perto" placeholder="Perto da fonte" value={detalhe} onChangeText={setDetalhe} maxLength={80} /> : null}
      <Texto tom="suave">{ajudas ? `A equipe recebe o seu nome, o lugar e o que ajuda você: ${ajudas}.` : 'A equipe recebe o seu nome e o lugar.'}</Texto>
    </FolhaQueSobe>
  );
}
