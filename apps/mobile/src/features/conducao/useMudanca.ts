/** Estado de adiar ou cancelar. Evento de vários dias mantém a duração no novo dia. */
import { useState } from 'react';
import { useEnvio } from '../../shared/hooks/useEnvio';
import type { ApiConducao } from './api';
import { mascaraDia, novoPeriodo } from './momento';
import type { EventoConduzido } from './modelo';

export type Acao = 'adiar' | 'cancelar';

export function useMudanca(evento: EventoConduzido, api: Pick<ApiConducao, 'adiar' | 'cancelar'>, onMudou: () => void) {
  const [acao, setAcao] = useState<Acao>('adiar');
  const [dia, setDia] = useState('');
  const [motivo, setMotivo] = useState('');
  const [avisados, setAvisados] = useState<number | null>(null);
  const envio = useEnvio();
  const periodo = novoPeriodo(dia, evento);
  const conferir = (): boolean => {
    const erro = acao === 'adiar' && !periodo ? 'Escreva o novo dia, como 27/03/2027.' : motivo.trim().length < 3 ? 'Conte o motivo em poucas palavras.' : null;
    envio.setErro(erro);
    return !erro;
  };
  const enviar = () => void envio.enviar(async () => {
    const texto = motivo.trim();
    setAvisados(acao === 'adiar' && periodo ? await api.adiar(evento.slug, { ...periodo, motivo: texto }) : await api.cancelar(evento.slug, texto));
    onMudou();
  });
  return { acao, setAcao, dia, setDia: (texto: string) => setDia(mascaraDia(texto)), motivo, setMotivo, avisados, conferir, enviar, enviando: envio.enviando, erro: envio.erro };
}
