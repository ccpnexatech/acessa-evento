/**
 * Espaço do expositor no celular (momento "Entrou um expositor"): o que falta
 * fazer, estandes, nível, contrato, equipe e credenciais. Marca, serviços e
 * montagem são editados na área web; aqui aparecem para conferência.
 */
import { Carregando, MensagemErro, Tela } from '@acessa-evento/ui';
import { useCarga } from '../../shared/hooks/useCarga';
import type { ApiAreas } from './api';
import { ContratoDoPortal } from './ContratoDoPortal';
import { EquipeDoPortal } from './EquipeDoPortal';
import { EstandesDoPortal } from './EstandesDoPortal';
import { papeisPorExtenso } from './modelo';
import { MontagemDoPortal } from './MontagemDoPortal';
import { PendenciasDoPortal } from './PendenciasDoPortal';
import { useAcaoDoPortal } from './useAcaoDoPortal';

export function TelaPortal({ api, id, onVoltar }: { readonly api: ApiAreas; readonly id: string; readonly onVoltar: () => void }) {
  const carga = useCarga(async () => {
    const portal = await api.portal(id);
    // O mapa é cortesia para escolher estande; sem ele, o resto do espaço abre igual.
    const livres = (await api.mapa(portal.participacao.evento.slug).catch(() => [])).filter((estande) => estande.situacao === 'livre');
    return { portal, livres };
  }, [api, id]);
  const acao = useAcaoDoPortal(carga.recarregar);
  const portal = carga.dados?.portal;
  if (!portal) {
    return (
      <Tela titulo="Meu espaço" voltar={onVoltar}>
        {carga.carregando ? <Carregando rotulo="Carregando o seu espaço" /> : null}
        <MensagemErro texto={carga.erro} />
      </Tela>
    );
  }
  const papel = portal.participacao.papel ?? 'equipe';
  const responsavel = papel === 'responsavel';
  const partes = { api, id, portal, responsavel, acao };
  return (
    <Tela titulo={portal.participacao.parceiro} sobretitulo={`${portal.participacao.evento.nome} · você é ${papeisPorExtenso([papel]).toLowerCase()}`} voltar={onVoltar}>
      <MensagemErro texto={acao.erro} />
      <MensagemErro texto={acao.aviso} tom="info" />
      <PendenciasDoPortal pendencias={portal.pendencias} />
      <EstandesDoPortal {...partes} livres={carga.dados?.livres ?? []} />
      <ContratoDoPortal {...partes} />
      <EquipeDoPortal {...partes} />
      <MontagemDoPortal portal={portal} />
    </Tela>
  );
}
