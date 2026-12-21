/** Abre o assistente salvo na hora e troca pela versão nova se a pessoa ainda não começou. */
import { useEffect, useState } from 'react';
import { mensagemSemAssistente } from './conversa';
import type { Assistente } from './modelo';
import type { AssistenteOffline } from './sincronizacao';

export type ServicoAssistente = Pick<AssistenteOffline, 'salvo' | 'sincronizar' | 'avaliar' | 'enviarPendentes'>;

export function useAssistente(servico: ServicoAssistente, aoTrocar: (novo: Assistente) => void) {
  const [assistente, setAssistente] = useState<Assistente | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    void (async () => {
      const salvo = await servico.salvo();
      if (vivo && salvo) {
        setAssistente(salvo);
        aoTrocar(salvo);
        setCarregando(false);
      }
      try {
        const novo = await servico.sincronizar();
        if (!vivo) return;
        // No meio do caminho, mantém a versão que a pessoa está usando.
        setAssistente((atual) => (atual && atual.versao === novo.versao ? atual : novo));
        aoTrocar(novo);
        void servico.enviarPendentes();
      } catch (falha) {
        if (vivo && !salvo) setErro(mensagemSemAssistente(falha));
      } finally {
        if (vivo) setCarregando(false);
      }
    })();
    return () => {
      vivo = false;
    };
    // aoTrocar só mexe em estado; quem reinicia a carga é a troca de serviço.
  }, [servico]);

  return { assistente, carregando, erro };
}
