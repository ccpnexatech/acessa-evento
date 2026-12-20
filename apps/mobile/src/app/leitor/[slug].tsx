import { randomUUID } from 'expo-crypto';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ProvedorLeitor } from '../../features/acessos/ProvedorLeitor';
import { FluxoLeitor } from '../../features/acessos/FluxoLeitor';
import { LeitorCamera } from '../../shared/portao/LeitorCamera';
import { vibrarLeitura } from '../../shared/portao/vibracao';
import { useSessao } from '../../shared/sessao/ProvedorSessao';

export default function Leitor() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { requisitar, cofre } = useSessao();
  const router = useRouter();
  return (
    <ProvedorLeitor slug={slug} requisitar={requisitar} cofre={cofre} gerarId={randomUUID}>
      <FluxoLeitor Leitor={LeitorCamera} vibrar={vibrarLeitura} onSair={() => (router.canGoBack() ? router.back() : router.replace('/areas'))} />
    </ProvedorLeitor>
  );
}
