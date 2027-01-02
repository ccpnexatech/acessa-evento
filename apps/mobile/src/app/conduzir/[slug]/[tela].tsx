import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { Linking } from 'react-native';
import { TelaDaConducao } from '../../../features/conducao/TelaDaConducao';
import { useConducao } from '../../../features/conducao/useConducao';
import { useMontagem } from '../../../features/montagem/ProvedorDaMontagem';
import { TelaDaMontagem } from '../../../features/montagem/TelaDaMontagem';
import { compartilharEvento } from '../../../shared/compartilhar/evento';
import { useVoltar } from '../../../shared/navegacao/useVoltar';

const CUIDADOS = ['pessoas', 'mudar', 'avisos'];
const PEDIDOS = 'https://github.com/ccpnexatech/Picote/issues/new';

/** As telas de dentro do painel do evento: cada peça, os números, a prévia e o que se cuida depois de aberto. */
export default function DentroDoPainel() {
  const { slug, tela } = useLocalSearchParams<{ slug: string; tela: string }>();
  const router = useRouter();
  const api = useConducao();
  const { evento, recarregar } = useMontagem();
  const voltar = useVoltar({ pathname: '/conduzir/[slug]', params: { slug } });
  if (!slug || !tela) return <Redirect href="/meus-eventos" />;
  if (CUIDADOS.includes(tela)) return <TelaDaConducao tela={tela} evento={evento} api={api} onMudou={() => void recarregar()} onMeusEventos={() => router.dismissTo('/meus-eventos')} onVoltar={voltar} />;
  return (
    <TelaDaMontagem tela={tela} onVoltar={voltar} onChamar={() => void compartilharEvento(evento)} onPedir={(texto) => void Linking.openURL(`${PEDIDOS}?title=${encodeURIComponent(`Peça nova: ${texto}`)}`)}
      onIr={(destino) => router.push({ pathname: '/conduzir/[slug]/[tela]', params: { slug, tela: destino } })} />
  );
}
