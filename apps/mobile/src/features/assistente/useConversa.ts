/** O caminho da pessoa pelo grafo: escolher, voltar, recomeçar e avaliar a resposta. */
import { useCallback, useState } from 'react';
import type { Passo } from './conversa';
import type { Assistente } from './modelo';
import type { ServicoAssistente } from './useAssistente';

export type Fim = null | 'sim' | 'nao' | 'canais';

export function useConversa(servico: ServicoAssistente) {
  const [caminho, setCaminho] = useState<Passo[]>([]);
  const [fim, setFim] = useState<Fim>(null);
  const atual = caminho.at(-1);

  const comecar = useCallback((assistente: Assistente) => setCaminho((lista) => (lista.length > 1 ? lista : [{ id: assistente.grafo.inicio }])), []);
  const escolher = (indice: number, destino: string) => {
    setFim(null);
    setCaminho((lista) => [...lista.slice(0, -1), { id: lista.at(-1)?.id ?? '', escolha: indice }, { id: destino }]);
  };
  const voltar = () => {
    setFim(null);
    setCaminho((lista) => (lista.length > 1 ? lista.slice(0, -1) : lista));
  };
  const recomecar = (assistente: Assistente) => {
    setFim(null);
    setCaminho([{ id: assistente.grafo.inicio }]);
  };
  const avaliar = (assistente: Assistente, util: boolean) => {
    setFim(util ? 'sim' : 'nao');
    void servico.avaliar({ versao: assistente.versao, respostaId: atual?.id ?? '', util });
  };
  return { caminho, atual, fim, setFim, comecar, escolher, voltar, recomecar, avaliar };
}
