/** Resultado do check-in: o cartão grande e o que a pessoa precisa de acessibilidade. */
import { useEffect } from 'react';
import { AccessibilityInfo } from 'react-native';
import { Botao, Tela } from '@acessa-evento/ui';
import { resumoDoResultado } from './resumoDoResultado';
import type { Resultado } from './modelo';
import { CartaoDoResultado } from '../../shared/portao/CartaoDoResultado';
import { OrientacaoDoRecurso } from '../../shared/portao/OrientacaoDoRecurso';

interface Props {
  readonly resultado: Resultado;
  readonly agora: number;
  readonly onProximo: () => void;
  readonly onInicio: () => void;
}

export function TelaResultado({ resultado, agora, onProximo, onInicio }: Props) {
  const resumo = resumoDoResultado(resultado, agora);

  // Quem usa leitor de tela na equipe ouve o resultado sem procurar na tela.
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(resumo.anuncio);
  }, [resumo.anuncio]);

  return (
    <Tela titulo={resumo.titulo} rodape={<Botao rotulo={resumo.acao} onPress={onProximo} />}>
      <CartaoDoResultado tom={resumo.tom} nome={resumo.participante?.nome} categoria={resumo.participante?.tipo} linhas={resumo.linhas} />
      {resumo.participante?.recursos.map((recurso) => <OrientacaoDoRecurso key={recurso} recurso={recurso} />)}
      <Botao variante="texto" rotulo="Voltar ao início" onPress={onInicio} />
    </Tela>
  );
}
