import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { Duas, useFaixa } from '@acessa-evento/ui';
import { TelaEventos } from '../features/inscricao/TelaEventos';
import { PainelSemEvento } from '../features/inscricao/PainelSemEvento';
import { apiInscricao } from '../features/inscricao/api';
import { useIngressosOpcional } from '../features/inscricao/ProvedorIngressos';
import { useSessao } from '../shared/sessao/ProvedorSessao';
import { lerInteresses } from '../shared/vitrine/interesses';
import type { Interesses } from '../shared/vitrine/interesses';
import { PaginaDoEvento } from './evento/[slug]';

/**
 * Explorar. No celular, tocar num evento abre a página dele. No dobrável aberto
 * (ADR 0045), a página abre na coluna da direita e a lista fica à vista. Se a
 * pessoa fecha o aparelho com um evento aberto, ele vira a página inteira.
 */
export default function Eventos() {
  const { estado, requisitar, cofre, lembrarDestino } = useSessao();
  const api = useMemo(() => apiInscricao(requisitar), [requisitar]);
  const router = useRouter();
  const faixa = useFaixa();
  const [interesses, setInteresses] = useState<Interesses | undefined>();
  const [aberto, setAberto] = useState<string | undefined>();
  const seusEventos = useIngressosOpcional()?.ingressos.map((ingresso) => ingresso.evento) ?? [];

  useEffect(() => {
    let vivo = true;
    void lerInteresses(cofre).then((guardados) => vivo && setInteresses(guardados));
    return () => {
      vivo = false;
    };
  }, [cofre]);

  // Fechou o dobrável com um evento ao lado: o evento continua na tela, agora inteiro.
  useEffect(() => {
    if (faixa === 'compacta' && aberto) {
      setAberto(undefined);
      router.push({ pathname: '/evento/[slug]', params: { slug: aberto } });
    }
  }, [faixa, aberto, router]);

  const lista = (
    <TelaEventos
      api={api}
      cofre={cofre}
      seusEventos={seusEventos}
      {...(interesses ? { interesses } : {})}
      {...(aberto ? { selecionado: aberto } : {})}
      onAbrir={(slug) => (faixa === 'compacta' ? router.push({ pathname: '/evento/[slug]', params: { slug } }) : setAberto(slug))}
      onOrganizar={() => {
        if (estado.tipo === 'logado') {
          router.push('/organizar');
        } else {
          // Depois do código por e-mail, a pessoa volta direto para montar o evento.
          lembrarDestino('/organizar');
          router.push('/entrar');
        }
      }}
    />
  );
  const detalhe = aberto
    ? <PaginaDoEvento key={aberto} slug={aberto} rotuloVoltar="Fechar o evento" onVoltar={() => setAberto(undefined)} />
    : <PainelSemEvento />;
  return <Duas lista={lista} detalhe={detalhe} />;
}
