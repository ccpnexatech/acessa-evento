/** Avisos: o que mudou nos eventos da pessoa, do mais novo para o mais antigo. Abrir a tela já marca como lido. */
import { useEffect } from 'react';
import { Bloco, Carregando, EstadoTela, Tela } from '@acessa-evento/ui';
import { useCarga } from '../../shared/hooks/useCarga';
import { usePuxar } from '../../shared/hooks/usePuxar';
import type { ApiParticipacao } from '../../shared/participacao/api';
import { LinhaDoAviso } from './LinhaDoAviso';

interface Props {
  readonly api: Pick<ApiParticipacao, 'avisos' | 'marcarLidos'>;
  readonly onAbrir: (slug: string) => void;
  readonly onVoltar: () => void;
}

export function TelaAvisos({ api, onAbrir, onVoltar }: Props) {
  const { dados: avisos, carregando, erro, recarregar } = useCarga(() => api.avisos(), [api]);
  const puxar = usePuxar(recarregar, carregando);

  useEffect(() => {
    const novos = (avisos ?? []).filter((aviso) => !aviso.lido).map((aviso) => aviso.id);
    if (novos.length) void api.marcarLidos(novos).catch(() => undefined);
  }, [avisos, api]);

  return (
    <Tela titulo="Avisos" voltar={onVoltar} {...(avisos ? puxar : {})}>
      {carregando && !avisos ? <Carregando rotulo="Carregando os avisos" /> : null}
      {erro ? <EstadoTela tipo="erro" titulo="Não deu para carregar" texto={erro} rotuloAcao="Tentar de novo" onAcao={recarregar} /> : null}
      {avisos?.length === 0 ? <EstadoTela tipo="vazio" titulo="Nenhum aviso" texto="Quando um evento seu mudar de dia, de lugar ou tiver um recado, aparece aqui." /> : null}
      {avisos?.length ? <Bloco>{avisos.map((aviso) => <LinhaDoAviso key={aviso.id} aviso={aviso} onAbrir={() => onAbrir(aviso.evento.slug)} />)}</Bloco> : null}
    </Tela>
  );
}
