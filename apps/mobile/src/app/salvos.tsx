import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { apiInscricao } from '../features/inscricao/api';
import { TelaSalvos } from '../features/participacao/TelaSalvos';
import { useVoltar } from '../shared/navegacao/useVoltar';
import { useParticipacao } from '../shared/participacao/useParticipacao';
import { useSessao } from '../shared/sessao/ProvedorSessao';

export default function Salvos() {
  const router = useRouter();
  const { requisitar } = useSessao();
  const participacao = useParticipacao();
  // A API guarda só o endereço; o desenho vem da mesma lista que a aba Eventos mostra.
  const carregarSalvos = useCallback(async () => {
    const [enderecos, eventos] = await Promise.all([participacao.salvos(), apiInscricao(requisitar).eventos()]);
    return enderecos.flatMap((slug) => eventos.filter((evento) => evento.slug === slug));
  }, [participacao, requisitar]);
  return <TelaSalvos carregarSalvos={carregarSalvos} onTirar={(slug) => participacao.salvar(slug, false)} onAbrir={(slug) => router.push({ pathname: '/evento/[slug]', params: { slug } })} onVerEventos={() => router.navigate('/explorar')} onVoltar={useVoltar('/explorar')} />;
}
