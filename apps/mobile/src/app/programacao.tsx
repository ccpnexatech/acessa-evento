import { useEffect, useState } from 'react';
import { Redirect, useRouter } from 'expo-router';
import { Duas, useFaixa } from '@acessa-evento/ui';
import { PainelSemAtividade } from '../features/agenda/PainelSemAtividade';
import { TelaAgenda } from '../features/agenda/TelaAgenda';
import { TelaDetalhe } from '../features/agenda/TelaDetalhe';
import { ingressoDaVez } from '../features/inscricao/eventoDaVez';
import { useIngressos } from '../features/inscricao/ProvedorIngressos';
import { quandoE } from '../features/inscricao/quandoAcontece';
import { hojeEmFortaleza } from '../shared/evento/bilhete';
import { useVoltar } from '../shared/navegacao/useVoltar';

/** A programação do evento da vez. No dobrável aberto (ADR 0047), a atividade abre ao lado; ao fechar, vira a página inteira. */
export default function ProgramacaoDoEvento() {
  const router = useRouter();
  const voltar = useVoltar();
  const faixa = useFaixa();
  const { ingressos, carregando } = useIngressos();
  const evento = ingressoDaVez(ingressos, hojeEmFortaleza())?.evento;
  const [aberta, setAberta] = useState<string | undefined>();
  useEffect(() => {
    if (faixa === 'compacta' && aberta) {
      setAberta(undefined);
      router.push({ pathname: '/atividade/[id]', params: { id: aberta } });
    }
  }, [faixa, aberta, router]);
  if (!evento && carregando) return null;
  if (!evento) return <Redirect href="/" />;
  const lista = (
    <TelaAgenda evento={{ nome: evento.nome, arte: evento.arte, tipo: evento.tipo, quando: quandoE(evento, hojeEmFortaleza()) }} onVoltar={voltar} {...(aberta ? { selecionada: aberta } : {})}
      onAbrir={(id) => (faixa === 'compacta' ? router.push({ pathname: '/atividade/[id]', params: { id } }) : setAberta(id))} />
  );
  const detalhe = aberta ? <TelaDetalhe key={aberta} atividadeId={aberta} rotuloVoltar="Fechar a palestra" onVoltar={() => setAberta(undefined)} /> : <PainelSemAtividade />;
  return <Duas lista={lista} detalhe={detalhe} />;
}
