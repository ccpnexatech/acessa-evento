import { useLocalSearchParams } from 'expo-router';
import { apiInscricao } from '../../features/inscricao/api';
import { TelaDenunciar } from '../../features/participacao/TelaDenunciar';
import { useCarga } from '../../shared/hooks/useCarga';
import { useVoltar } from '../../shared/navegacao/useVoltar';
import { useParticipacao } from '../../shared/participacao/useParticipacao';
import { useSessao } from '../../shared/sessao/ProvedorSessao';

export default function Denunciar() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { requisitar } = useSessao();
  // Sem o evento (internet caiu), a denúncia continua possível: some só o cartão com o nome.
  const { dados: evento } = useCarga(() => apiInscricao(requisitar).evento(String(slug)), [requisitar, slug]);
  return <TelaDenunciar slug={String(slug)} evento={evento} api={useParticipacao()} onVoltar={useVoltar()} />;
}
