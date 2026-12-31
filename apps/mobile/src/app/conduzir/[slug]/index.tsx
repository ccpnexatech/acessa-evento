import { useCallback, useState } from 'react';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { CargaDoEvento } from '../../../features/conducao/CargaDoEvento';
import { TelaPainel } from '../../../features/conducao/TelaPainel';
import { useConducao } from '../../../features/conducao/useConducao';
import { useVoltar } from '../../../shared/navegacao/useVoltar';

export default function Painel() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const api = useConducao();
  const voltar = useVoltar('/meus-eventos');
  const [visita, setVisita] = useState(0);
  useFocusEffect(useCallback(() => setVisita((atual) => atual + 1), []));
  return (
    <CargaDoEvento key={visita} slug={slug} api={api} onVoltar={voltar}>
      {(evento, recarregar) => (
        <TelaPainel evento={evento} api={api} onMudou={recarregar} onVoltar={voltar}
          onIr={(tela) => router.push({ pathname: '/conduzir/[slug]/[tela]', params: { slug, tela } })}
          onVerPagina={() => router.push({ pathname: '/evento/[slug]', params: { slug } })}
          onFoto={() => router.push({ pathname: '/capa/[slug]', params: { slug } })}
          onChegouODia={() => router.push(`/hoje/${slug}?leitor=1`)} />
      )}
    </CargaDoEvento>
  );
}
