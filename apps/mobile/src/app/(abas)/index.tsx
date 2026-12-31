import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { BotaoRedondo, Duas, useFaixa } from '@acessa-evento/ui';
import { TelaAgenda } from '../../features/agenda/TelaAgenda';
import { TelaDetalhe } from '../../features/agenda/TelaDetalhe';
import { PainelSemAtividade } from '../../features/agenda/PainelSemAtividade';
import { AtalhoIngresso } from '../../features/inscricao/AtalhoIngresso';
import { ingressoDaVez } from '../../features/inscricao/eventoDaVez';
import { useIngressos } from '../../features/inscricao/ProvedorIngressos';
import { TelaHojeVazia } from '../../features/inscricao/TelaHojeVazia';
import { hojeEmFortaleza } from '../../shared/evento/bilhete';

/**
 * Hoje: o ingresso e a programação do evento da vez (ADR 0056). No celular,
 * tocar numa sessão abre o detalhe. No dobrável aberto (ADR 0047), o detalhe
 * abre ao lado. Fechar o aparelho com uma sessão aberta leva o detalhe para a tela inteira.
 */
export default function Hoje() {
  const router = useRouter();
  const faixa = useFaixa();
  const { ingressos } = useIngressos();
  const ingresso = ingressoDaVez(ingressos, hojeEmFortaleza());
  const [aberta, setAberta] = useState<string | undefined>();

  useEffect(() => {
    if (faixa === 'compacta' && aberta) {
      setAberta(undefined);
      router.push({ pathname: '/atividade/[id]', params: { id: aberta } });
    }
  }, [faixa, aberta, router]);

  const avisos = <BotaoRedondo icone="avisos" rotulo="Avisos" onPress={() => router.push('/avisos')} />;
  if (!ingresso) return <TelaHojeVazia acao={avisos} onVerEventos={() => router.navigate('/explorar')} />;
  const lista = (
    <TelaAgenda
      acao={avisos}
      {...(aberta ? { selecionada: aberta } : {})}
      onAbrir={(id) => (faixa === 'compacta' ? router.push({ pathname: '/atividade/[id]', params: { id } }) : setAberta(id))}
      topo={<AtalhoIngresso ingresso={ingresso} onMostrar={() => router.navigate('/ingresso')} />}
    />
  );
  const detalhe = aberta
    ? <TelaDetalhe key={aberta} atividadeId={aberta} rotuloVoltar="Fechar a palestra" onVoltar={() => setAberta(undefined)} />
    : <PainelSemAtividade />;
  return <Duas lista={lista} detalhe={detalhe} />;
}
