/** Resultado da leitura: o cartão grande, a meia-entrada a conferir e o que a pessoa precisa. */
import { useEffect } from 'react';
import { AccessibilityInfo } from 'react-native';
import { Botao, Tela } from '@acessa-evento/ui';
import { ConferenciaDeMeia } from './ConferenciaDeMeia';
import { resumoDoResultado } from './resumoDoResultado';
import type { ResultadoLeitura } from './modelo';
import { CartaoDoResultado } from '../../shared/portao/CartaoDoResultado';
import { OrientacaoDoRecurso } from '../../shared/portao/OrientacaoDoRecurso';

interface Props {
  readonly resultado: ResultadoLeitura;
  readonly agora: number;
  readonly onProximo: () => void;
  readonly onInicio: () => void;
}

export function TelaResultado({ resultado, agora, onProximo, onInicio }: Props) {
  const resumo = resumoDoResultado(resultado, agora);
  const liberado = resultado.tipo === 'liberado' ? resultado : null;

  // Quem usa leitor de tela na equipe ouve o resultado sem procurar na tela.
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(resumo.anuncio);
  }, [resumo.anuncio]);

  return (
    <Tela titulo={resumo.titulo} rodape={<Botao rotulo={resumo.acao} onPress={onProximo} />}>
      <CartaoDoResultado tom={resumo.tom} nome={resumo.credencial?.nome} categoria={resumo.categoria} linhas={resumo.linhas} />
      {liberado?.meia ? <ConferenciaDeMeia meia={liberado.meia} /> : null}
      {liberado?.credencial.recursos.map((recurso) => <OrientacaoDoRecurso key={recurso} recurso={recurso} />)}
      <Botao variante="texto" rotulo="Voltar ao início" onPress={onInicio} />
    </Tela>
  );
}
