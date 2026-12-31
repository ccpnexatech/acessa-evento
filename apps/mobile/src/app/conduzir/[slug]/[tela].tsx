import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { CargaDoEvento } from '../../../features/conducao/CargaDoEvento';
import { TelaDaConducao } from '../../../features/conducao/TelaDaConducao';
import { useConducao } from '../../../features/conducao/useConducao';
import { compartilharEvento } from '../../../shared/compartilhar/evento';
import { useVoltar } from '../../../shared/navegacao/useVoltar';

/** As telas de dentro do painel do evento: quem vai, números, avisos, mudar o dia e cada peça. */
export default function DentroDoPainel() {
  const { slug, tela } = useLocalSearchParams<{ slug: string; tela: string }>();
  const router = useRouter();
  const api = useConducao();
  const voltar = useVoltar({ pathname: '/conduzir/[slug]', params: { slug } });
  if (!slug || !tela) return <Redirect href="/meus-eventos" />;
  return (
    <CargaDoEvento slug={slug} api={api} onVoltar={voltar}>
      {(evento, recarregar) => (
        <TelaDaConducao tela={tela} evento={evento} api={api} onMudou={recarregar} onVoltar={voltar}
          onIr={(destino) => router.push({ pathname: '/conduzir/[slug]/[tela]', params: { slug, tela: destino } })}
          onCompartilhar={() => void compartilharEvento(evento)} />
      )}
    </CargaDoEvento>
  );
}
