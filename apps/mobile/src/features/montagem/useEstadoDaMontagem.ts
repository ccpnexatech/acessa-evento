/** Busca o evento e as listas das peças que ele usa, e guarda cada mudança: a tela muda na hora e volta atrás se a API recusar. */
import { useCallback, useEffect, useState } from 'react';
import { mensagemDaFalha } from '../../shared/hooks/useEnvio';
import type { ApiDaMontagem } from './api';
import { listaDa } from './itens';
import { LISTAS_VAZIAS } from './modelo';
import type { EventoMontado, Listas, NomeDaLista, Valores } from './modelo';

/** Estas aparecem em mais de uma tela; as outras só quando a peça está no evento. */
const SEMPRE: readonly NomeDaLista[] = ['tipos-ingresso', 'atividades', 'salas', 'palestrantes'];
const listasDe = (pecas: readonly string[]): NomeDaLista[] => [...new Set([...SEMPRE, ...pecas.filter((peca) => !['programacao', 'salas', 'palestrantes'].includes(peca)).map(listaDa)])];

export function useEstadoDaMontagem(api: ApiDaMontagem, slug: string) {
  const [evento, setEvento] = useState<EventoMontado | null>(null);
  const [listas, setListas] = useState<Listas>(LISTAS_VAZIAS);
  const [falha, setFalha] = useState<string | null>(null);

  const buscarListas = useCallback(async (...nomes: readonly NomeDaLista[]) => {
    const achadas = await Promise.all(nomes.map(async (nome) => [nome, await api.lista(slug, nome)] as const));
    setListas((atuais) => ({ ...atuais, ...Object.fromEntries(achadas) }));
  }, [api, slug]);

  const recarregar = useCallback(async () => {
    setFalha(null);
    try {
      const achado = await api.evento(slug);
      if (achado.papeis.some((papel) => papel === 'dono' || papel === 'admin')) await buscarListas(...listasDe(achado.pecas));
      setEvento(achado);
    } catch (motivo) {
      setFalha(mensagemDaFalha(motivo));
    }
  }, [api, slug, buscarListas]);
  useEffect(() => void recarregar(), [recarregar]);

  /** Muda já na tela; se a API recusar, volta como estava e diz por quê. */
  const alterar = async (valores: Valores): Promise<void> => {
    const antes = evento;
    setFalha(null);
    setEvento((atual) => (atual ? { ...atual, ...valores } : atual));
    try {
      await api.alterar(slug, valores);
    } catch (motivo) {
      setEvento(antes);
      throw motivo;
    }
  };
  /** Para interruptor e pílula: não há botão de enviar, então o erro aparece no pé da tela. */
  const ajustar = (valores: Valores): void => void alterar(valores).catch((motivo: unknown) => setFalha(mensagemDaFalha(motivo)));
  return { evento, listas, falha, setFalha, recarregar, buscarListas, alterar, ajustar };
}
