import { useMemo } from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { apiDaMontagem } from '../../../features/montagem/api';
import { ProvedorDaMontagem } from '../../../features/montagem/ProvedorDaMontagem';
import { cofreArquivos } from '../../../shared/armazenamento/cofre';
import { useOpcoesDaPilha } from '../../../shared/navegacao/useOpcoesDaPilha';
import { useVoltar } from '../../../shared/navegacao/useVoltar';
import { useSessao } from '../../../shared/sessao/ProvedorSessao';

/** Um evento só, para o painel e todas as telas de dentro: o que muda numa aparece na outra. */
export default function DentroDoEvento() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { requisitar } = useSessao();
  const api = useMemo(() => apiDaMontagem(requisitar), [requisitar]);
  return <ProvedorDaMontagem key={slug} api={api} slug={slug} cofre={cofreArquivos} onVoltar={useVoltar('/meus-eventos')}><Stack screenOptions={useOpcoesDaPilha()} /></ProvedorDaMontagem>;
}
