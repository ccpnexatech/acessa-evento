import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { BotaoRedondo, Duas, useFaixa } from '@acessa-evento/ui';
import { TelaEventos } from '../features/inscricao/TelaEventos';
import { PainelSemEvento } from '../features/inscricao/PainelSemEvento';
import { apiInscricao } from '../features/inscricao/api';
import { useIngressosOpcional } from '../features/inscricao/ProvedorIngressos';
import { useSessao } from '../shared/sessao/ProvedorSessao';
import { PaginaDoEvento } from './evento/[slug]';

/**
 * Explorar. No celular, tocar num evento abre a página dele. No dobrável aberto
 * (ADR 0045), a página abre na coluna da direita e a lista fica à vista. Se a
 * pessoa fecha o aparelho com um evento aberto, ele vira a página inteira.
 */
export default function Eventos() {
  const { estado, requisitar, cofre } = useSessao();
  const api = useMemo(() => apiInscricao(requisitar), [requisitar]);
  const router = useRouter();
  const faixa = useFaixa();
  const [aberto, setAberto] = useState<string | undefined>();
  const ingressos = useIngressosOpcional()?.ingressos;
  const comIngresso = useMemo(() => new Set(ingressos?.map((ingresso) => ingresso.evento.slug)), [ingressos]);

  // Fechou o dobrável com um evento ao lado: o evento continua na tela, agora inteiro.
  useEffect(() => {
    if (faixa === 'compacta' && aberto) {
      setAberto(undefined);
      router.push({ pathname: '/evento/[slug]', params: { slug: aberto } });
    }
  }, [faixa, aberto, router]);

  const logado = estado.tipo === 'logado';
  const botoes = (
    <>
      <BotaoRedondo icone="buscar" rotulo="Buscar evento" onPress={() => router.push('/buscar')} />
      {logado ? <BotaoRedondo icone="salvar" rotulo="Eventos salvos" onPress={() => router.push('/salvos')} /> : <BotaoRedondo icone="pessoa" rotulo="Entrar" onPress={() => router.push('/entrar')} />}
    </>
  );
  const lista = (
    <TelaEventos
      api={api} cofre={cofre} comIngresso={comIngresso} acao={botoes}
      {...(aberto ? { selecionado: aberto } : {})}
      onAbrir={(slug) => (faixa === 'compacta' ? router.push({ pathname: '/evento/[slug]', params: { slug } }) : setAberto(slug))}
      onVerIngresso={(slug) => router.navigate({ pathname: '/ingresso', params: { evento: slug } })}
    />
  );
  const detalhe = aberto
    ? <PaginaDoEvento key={aberto} slug={aberto} rotuloVoltar="Fechar o evento" onVoltar={() => setAberto(undefined)} />
    : <PainelSemEvento />;
  return <Duas lista={lista} detalhe={detalhe} />;
}
