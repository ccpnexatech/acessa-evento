/** Resultado do check-in: a cor na tela inteira e o que a pessoa precisa de acessibilidade. */
import { useEffect } from 'react';
import { AccessibilityInfo } from 'react-native';
import { PaginaDoVeredito } from '@acessa-evento/ui';
import { resumoDoResultado } from './resumoDoResultado';
import type { Resultado } from './modelo';
import { linhasDeAjuda } from '../../shared/portao/rotulos';

interface Props {
  readonly resultado: Resultado;
  readonly agora: number;
  readonly onProximo: () => void;
}

export function TelaResultado({ resultado, agora, onProximo }: Props) {
  const resumo = resumoDoResultado(resultado, agora);

  // Quem usa leitor de tela na equipe ouve o resultado sem procurar na tela.
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(resumo.anuncio);
  }, [resumo.anuncio]);

  const linhas = resumo.participante ? [{ rotulo: 'Ingresso', valor: resumo.participante.tipo }, ...linhasDeAjuda(resultado.tipo === 'valido' ? resumo.participante.recursos : [])] : [];
  return <PaginaDoVeredito tom={resumo.tom} titulo={resumo.titulo} frases={resumo.participante ? [resumo.participante.nome, ...resumo.linhas] : resumo.linhas} linhas={linhas} acao="Próximo" onAcao={onProximo} />;
}
