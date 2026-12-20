import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { TelaEventos } from '../features/inscricao/TelaEventos';
import { apiInscricao } from '../features/inscricao/api';
import { useSessao } from '../shared/sessao/ProvedorSessao';
import { lerInteresses } from '../shared/vitrine/interesses';
import type { Interesses } from '../shared/vitrine/interesses';

export default function Eventos() {
  const { estado, requisitar, cofre, lembrarDestino } = useSessao();
  const api = useMemo(() => apiInscricao(requisitar), [requisitar]);
  const router = useRouter();
  const [interesses, setInteresses] = useState<Interesses | undefined>();

  useEffect(() => {
    let vivo = true;
    void lerInteresses(cofre).then((i) => vivo && setInteresses(i));
    return () => {
      vivo = false;
    };
  }, [cofre]);

  return (
    <TelaEventos
      api={api}
      {...(interesses ? { interesses } : {})}
      onAbrir={(slug) => router.push({ pathname: '/evento/[slug]', params: { slug } })}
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
}
