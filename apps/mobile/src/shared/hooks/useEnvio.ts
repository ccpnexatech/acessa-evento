/**
 * Estado de um envio: "enviando" enquanto a promessa roda e a mensagem de erro
 * se ela falhar. A tela só diz o que enviar e o que fazer na falha.
 */
import { useState } from 'react';
import { ErroApi } from '../api/cliente';

export const mensagemDaFalha = (falha: unknown): string => (falha instanceof ErroApi ? falha.message : 'Algo deu errado. Tente de novo.');

export function useEnvio() {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const enviar = async (tarefa: () => Promise<void>, aoFalhar?: () => void) => {
    setErro(null);
    setEnviando(true);
    try {
      await tarefa();
    } catch (falha) {
      setErro(mensagemDaFalha(falha));
      aoFalhar?.();
    } finally {
      setEnviando(false);
    }
  };
  return { enviando, erro, setErro, enviar };
}
