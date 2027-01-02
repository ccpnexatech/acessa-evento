/** Escolhe a tela de dentro do evento pelo nome da rota; nome que não existe abre a busca de peças. */
import { configuracaoDa } from './textos';
import { TelaFoto } from './TelaFoto';
import { TelaNumeros } from './TelaNumeros';
import { TelaPalestrantes } from './TelaPalestrantes';
import { TelaPeca } from './TelaPeca';
import { TelaProcurarPecas } from './TelaProcurarPecas';
import { TelaProgramacao } from './TelaProgramacao';
import { TelaPublico } from './TelaPublico';
import { TelaReceber } from './TelaReceber';
import { TelaSalas } from './TelaSalas';

interface Props {
  readonly tela: string;
  readonly onIr: (tela: string) => void;
  readonly onChamar: () => void;
  readonly onPedir: (texto: string) => void;
  readonly onVoltar: () => void;
}

export function TelaDaMontagem({ tela, onIr, onChamar, onPedir, onVoltar }: Props) {
  const configuracao = configuracaoDa(tela);
  if (configuracao) return <TelaPeca peca={tela} configuracao={configuracao} onVoltar={onVoltar} />;
  if (tela === 'programacao') return <TelaProgramacao onSalas={() => onIr('salas')} onVoltar={onVoltar} />;
  if (tela === 'salas') return <TelaSalas onVoltar={onVoltar} />;
  if (tela === 'palestrantes') return <TelaPalestrantes onVoltar={onVoltar} />;
  if (tela === 'numeros') return <TelaNumeros onChamar={onChamar} onVoltar={onVoltar} />;
  if (tela === 'receber') return <TelaReceber onVoltar={onVoltar} />;
  if (tela === 'foto') return <TelaFoto onVoltar={onVoltar} />;
  if (tela === 'publico') return <TelaPublico onVoltar={onVoltar} />;
  return <TelaProcurarPecas onPedir={onPedir} onVoltar={onVoltar} />;
}
