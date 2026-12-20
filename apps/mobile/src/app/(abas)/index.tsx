import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { Duas, useFaixa } from '@acessa-evento/ui';
import { TelaAgenda } from '../../features/agenda/TelaAgenda';
import { TelaDetalhe } from '../../features/agenda/TelaDetalhe';
import { PainelSemAtividade } from '../../features/agenda/PainelSemAtividade';
import { AtalhoIngresso } from '../../features/inscricao/AtalhoIngresso';
import { useIngressos } from '../../features/inscricao/ProvedorIngressos';
import { EVENTO_SLUG } from '../../shared/config';

/**
 * Agenda. No celular, tocar numa sessão abre o detalhe. No dobrável aberto
 * (ADR 0047), o detalhe abre ao lado e a lista fica no lugar. Fechar o
 * aparelho com uma sessão aberta leva o detalhe para a tela inteira.
 */
export default function Agenda() {
  const router = useRouter();
  const faixa = useFaixa();
  const { ingressos } = useIngressos();
  const ingresso = ingressos.find((candidato) => candidato.evento.slug === EVENTO_SLUG);
  const [aberta, setAberta] = useState<string | undefined>();

  useEffect(() => {
    if (faixa === 'compacta' && aberta) {
      setAberta(undefined);
      router.push({ pathname: '/atividade/[id]', params: { id: aberta } });
    }
  }, [faixa, aberta, router]);

  const lista = (
    <TelaAgenda
      {...(aberta ? { selecionada: aberta } : {})}
      onAbrir={(id) => (faixa === 'compacta' ? router.push({ pathname: '/atividade/[id]', params: { id } }) : setAberta(id))}
      topo={ingresso ? <AtalhoIngresso ingresso={ingresso} onMostrar={() => router.navigate('/ingresso')} /> : null}
    />
  );
  const detalhe = aberta
    ? <TelaDetalhe key={aberta} atividadeId={aberta} rotuloVoltar="Fechar a palestra" onVoltar={() => setAberta(undefined)} />
    : <PainelSemAtividade />;
  return <Duas lista={lista} detalhe={detalhe} />;
}
