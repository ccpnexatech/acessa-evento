/**
 * "Minhas credenciais": QR de cada credencial e avisos do evento. Abre sem
 * internet com a cópia salva no aparelho (relatório F4). No dobrável aberto
 * ou no tablet, as credenciais ficam em duas colunas (ADR 0048).
 */
import { Aviso, Carregando, MensagemErro, Paragrafo, Secao, Tela, useFaixa } from '@acessa-evento/ui';
import type { Cofre } from '../../shared/armazenamento/cofre';
import { useCarga } from '../../shared/hooks/useCarga';
import type { ApiAreas } from './api';
import { CartaoDeArea } from './CartaoDeArea';
import { eventosComCredencial } from './credenciais';
import { GradeDeCredenciais } from './GradeDeCredenciais';
import type { AvisoDoEvento } from './modelo';
import { credenciaisComCopia } from './sincronizacao';

export function TelaCredenciais({ api, cofre, onVoltar }: { readonly api: ApiAreas; readonly cofre: Cofre; readonly onVoltar: () => void }) {
  const larga = useFaixa() !== 'compacta';
  const carga = useCarga(async () => {
    const { credenciais, salvas } = await credenciaisComCopia(api, cofre);
    if (salvas) return { credenciais, avisos: [] as AvisoDoEvento[], salvas };
    // Aviso é cortesia: se falhar, o QR aparece do mesmo jeito.
    const avisos = (await Promise.all(eventosComCredencial(credenciais).map((slug) => api.avisos(slug).catch((): AvisoDoEvento[] => [])))).flat();
    return { credenciais, avisos, salvas };
  }, [api, cofre]);
  const dados = carga.dados;
  return (
    <Tela titulo="Minhas credenciais" voltar={onVoltar} largura={larga ? 'cheia' : 'leitura'}>
      {carga.carregando && !dados ? <Carregando rotulo="Carregando suas credenciais" /> : null}
      <MensagemErro texto={carga.erro} />
      {dados?.salvas ? <Aviso tom="aviso" titulo="Sem internet">Mostrando as credenciais salvas neste celular. O QR continua valendo.</Aviso> : null}
      {dados?.avisos.length ? (
        <Secao titulo="Avisos">
          {dados.avisos.map((aviso) => <CartaoDeArea key={aviso.id} tom={aviso.urgente ? 'atencao' : 'neutro'} titulo={aviso.urgente ? `Urgente: ${aviso.titulo}` : aviso.titulo} linhas={[aviso.corpo]} />)}
        </Secao>
      ) : null}
      {dados?.credenciais.length === 0 ? <Paragrafo>Você ainda não tem credencial em nenhum evento.</Paragrafo> : null}
      {dados ? <GradeDeCredenciais credenciais={dados.credenciais} /> : null}
    </Tela>
  );
}
