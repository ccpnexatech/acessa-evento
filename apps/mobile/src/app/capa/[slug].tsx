import { Redirect, useLocalSearchParams } from 'expo-router';

/** O endereço antigo da foto do evento leva para a tela nova, dentro do painel. */
export default function Capa() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <Redirect href={{ pathname: '/conduzir/[slug]/[tela]', params: { slug, tela: 'foto' } }} />;
}
