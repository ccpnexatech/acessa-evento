import { useMemo } from 'react';
import { Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { TelaAssistente } from '../features/assistente/TelaAssistente';
import { AssistenteOffline } from '../features/assistente/sincronizacao';
import { ingressoDaVez } from '../features/inscricao/eventoDaVez';
import { useIngressosOpcional } from '../features/inscricao/ProvedorIngressos';
import { hojeEmFortaleza } from '../shared/evento/bilhete';
import { EVENTO_SLUG } from '../shared/config';
import { useSessao } from '../shared/sessao/ProvedorSessao';

export default function Assistente() {
  const { requisitar, cofre } = useSessao();
  const router = useRouter();
  // As respostas são do evento do próximo ingresso; sem nenhum, do evento do build.
  const slug = ingressoDaVez(useIngressosOpcional()?.ingressos ?? [], hojeEmFortaleza())?.evento.slug ?? EVENTO_SLUG;
  const servico = useMemo(() => new AssistenteOffline(requisitar, cofre, slug), [requisitar, cofre, slug]);
  return (
    <TelaAssistente
      servico={servico}
      abrirLink={(url) => void Linking.openURL(url).catch(() => undefined)}
      onFechar={() => (router.canGoBack() ? router.back() : router.replace('/'))}
    />
  );
}
