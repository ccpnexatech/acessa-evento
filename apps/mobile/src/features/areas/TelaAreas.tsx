/**
 * Troca de visão por papel: a mesma pessoa pode ser congressista, equipe,
 * organizadora e expositora. "Minhas áreas" mostra só o que ela tem, com o que
 * fazer em cada uma.
 */
import { Botao, Carregando, MensagemErro, Tela } from '@acessa-evento/ui';
import type { ApiAreas } from './api';
import { ConvitesDaEquipe } from './ConvitesDaEquipe';
import { EspacosDoParceiro } from './EspacosDoParceiro';
import { EventosDaEquipe } from './EventosDaEquipe';
import type { AcoesDoEvento } from './EventosDaEquipe';
import { semAreas } from './modelo';
import { ResumoDasCredenciais } from './ResumoDasCredenciais';
import { SemAreas } from './SemAreas';
import { useAreas } from './useAreas';

interface PropsAreas extends AcoesDoEvento {
  readonly api: ApiAreas;
  readonly onPortal: (id: string) => void;
  readonly onCredenciais: () => void;
  readonly onVoltar: () => void;
}

export function TelaAreas({ api, onPortal, onCredenciais, onVoltar, ...acoesDoEvento }: PropsAreas) {
  const { carga, erroDoConvite, aceitando, aceitar } = useAreas(api);
  const areas = carga.dados;
  return (
    <Tela titulo="Minhas áreas" voltar={onVoltar}>
      {carga.carregando && !areas ? <Carregando rotulo="Carregando suas áreas" /> : null}
      <MensagemErro texto={carga.erro ?? erroDoConvite} />
      {carga.erro ? <Botao variante="secundario" rotulo="Tentar de novo" onPress={carga.recarregar} /> : null}
      {carga.erro ? <Botao variante="texto" icone="credencial" rotulo="Ver credenciais salvas neste celular" onPress={onCredenciais} /> : null}
      {areas ? (
        <>
          <ConvitesDaEquipe convites={areas.inicio.convites} aceitando={aceitando} onAceitar={(id) => void aceitar(id)} />
          <EventosDaEquipe eventos={areas.inicio.eventos} {...acoesDoEvento} />
          <EspacosDoParceiro participacoes={areas.participacoes} onPortal={onPortal} />
          <ResumoDasCredenciais total={areas.credenciais.length} onCredenciais={onCredenciais} />
          {semAreas(areas) ? <SemAreas /> : null}
        </>
      ) : null}
    </Tela>
  );
}
