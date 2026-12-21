/** Carrega as áreas da pessoa (equipe, convites, espaços, credenciais) e aceita convites. */
import { useState } from 'react';
import { useCarga } from '../../shared/hooks/useCarga';
import type { ApiAreas } from './api';
import type { Areas } from './modelo';

export function useAreas(api: ApiAreas) {
  const carga = useCarga<Areas>(async () => {
    const [inicio, participacoes, credenciais] = await Promise.all([api.inicio(), api.participacoes(), api.credenciais()]);
    return { inicio, participacoes, credenciais };
  }, [api]);
  const [erroDoConvite, setErroDoConvite] = useState<string | null>(null);
  const [aceitando, setAceitando] = useState<string | null>(null);
  const aceitar = async (id: string) => {
    setAceitando(id);
    setErroDoConvite(null);
    try {
      await api.aceitarConvite(id);
      carga.recarregar();
    } catch (falha) {
      setErroDoConvite(falha instanceof Error ? falha.message : 'Não foi possível aceitar o convite.');
    } finally {
      setAceitando(null);
    }
  };
  return { carga, erroDoConvite, aceitando, aceitar };
}
