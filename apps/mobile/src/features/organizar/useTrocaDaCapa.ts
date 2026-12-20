/** Salva ou tira a foto da capa e diz o que mudou para quem vê o evento. */
import { useState } from 'react';
import type { ApiOrganizar } from './api';

const FOTO_SALVA = 'Foto salva. Ela já aparece no cartão e na página do evento.';
const FOTO_TIRADA = 'Foto tirada. O evento volta a mostrar a gravura de bandeirolas.';

export function useTrocaDaCapa(api: Pick<ApiOrganizar, 'trocarCapa'>, slug: string, onSalvo: (aviso: string) => void) {
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const trocar = async (capa: { capaUrl: string; capaDescricao: string } | null) => {
    setEnviando(true);
    setErroEnvio(null);
    try {
      await api.trocarCapa(slug, capa);
      onSalvo(capa ? FOTO_SALVA : FOTO_TIRADA);
    } catch (falha) {
      setErroEnvio(falha instanceof Error ? falha.message : 'Não deu para salvar a foto.');
    } finally {
      setEnviando(false);
    }
  };
  return { enviando, erroEnvio, trocar };
}
