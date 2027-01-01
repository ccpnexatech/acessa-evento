/** Resultado da leitura: a cor na tela inteira, a meia-entrada a conferir e o que a pessoa precisa. */
import { useEffect } from 'react';
import { AccessibilityInfo } from 'react-native';
import { PaginaDoVeredito } from '@acessa-evento/ui';
import { ConferenciaDeMeia } from './ConferenciaDeMeia';
import { resumoDoResultado } from './resumoDoResultado';
import type { ResultadoLeitura } from './modelo';
import { linhasDeAjuda } from '../../shared/portao/rotulos';

interface Props {
  readonly resultado: ResultadoLeitura;
  readonly agora: number;
  readonly onProximo: () => void;
}

export function TelaResultado({ resultado, agora, onProximo }: Props) {
  const resumo = resumoDoResultado(resultado, agora);
  const liberado = resultado.tipo === 'liberado' ? resultado : null;

  // Quem usa leitor de tela na equipe ouve o resultado sem procurar na tela.
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(resumo.anuncio);
  }, [resumo.anuncio]);

  const linhas = [
    ...(resumo.categoria ? [{ rotulo: 'Ingresso', valor: resumo.categoria }] : []),
    ...(liberado?.meia ? [{ rotulo: 'Meia', valor: `Ver ${liberado.meia.documento}` }] : []),
    ...linhasDeAjuda(liberado?.credencial.recursos ?? []),
  ];
  return (
    <PaginaDoVeredito tom={resumo.tom} titulo={resumo.titulo} frases={resumo.credencial ? [resumo.credencial.nome, ...resumo.linhas] : resumo.linhas} linhas={linhas} acao="Próximo" onAcao={onProximo}>
      {liberado?.meia ? <ConferenciaDeMeia meia={liberado.meia} /> : null}
    </PaginaDoVeredito>
  );
}
