/**
 * Uma ação por vez no espaço do expositor: marca qual botão está ocupado,
 * mostra o aviso de feito ou o erro, e recarrega o espaço nos dois casos.
 */
import { useState } from 'react';

export function useAcaoDoPortal(recarregar: () => void) {
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const fazer = async (chave: string, acao: () => Promise<void>, feito: string) => {
    setOcupado(chave);
    setErro(null);
    setAviso(null);
    try {
      await acao();
      setAviso(feito);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível concluir.');
    } finally {
      setOcupado(null);
      recarregar();
    }
  };
  return { ocupado, erro, aviso, fazer };
}

export type AcaoDoPortal = ReturnType<typeof useAcaoDoPortal>;
