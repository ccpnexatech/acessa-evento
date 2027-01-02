import { useCallback, useMemo } from 'react';
import { randomUUID } from 'expo-crypto';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ProvedorLeitor } from '../../features/acessos/ProvedorLeitor';
import { FluxoLeitor } from '../../features/acessos/FluxoLeitor';
import { PortariaComChamados } from '../../features/acessos/PortariaComChamados';
import { apiChamados } from '../../shared/chamados/api';
import { LeitorCamera } from '../../shared/portao/LeitorCamera';
import { vibrarLeitura } from '../../shared/portao/vibracao';
import { useSessao } from '../../shared/sessao/ProvedorSessao';

export default function Leitor() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { requisitar, cofre } = useSessao();
  const router = useRouter();
  const api = useMemo(() => apiChamados(requisitar), [requisitar]);
  const avisar = useCallback(() => vibrarLeitura('repetido'), []);
  const sair = () => (router.canGoBack() ? router.back() : router.replace('/areas'));
  return (
    <ProvedorLeitor slug={slug} requisitar={requisitar} cofre={cofre} gerarId={randomUUID}>
      <PortariaComChamados api={api} slug={slug} aoChegar={avisar} onSair={sair} leitor={(navegacao) => <FluxoLeitor Leitor={LeitorCamera} vibrar={vibrarLeitura} onSair={sair} navegacao={navegacao} />} />
    </ProvedorLeitor>
  );
}
