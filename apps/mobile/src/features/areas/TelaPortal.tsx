/**
 * Espaço do expositor no celular (momento "Entrou um expositor"): o que falta
 * fazer, estandes (escolha por lista, que funciona com leitor de tela), nível
 * calculado, contrato para ler e assinar, equipe e credenciais.
 * Marca, serviços e montagem são editados na área web; aqui aparecem para conferência.
 */
import { useState } from 'react';
import { useCarga } from '../../shared/hooks/useCarga';
import { Botao, CaixaMarcar, Carregando, MensagemErro, Paragrafo, Secao, Tela, Texto } from '@acessa-evento/ui';
import type { ApiAreas } from './api';
import { CartaoDeArea } from './componentes';
import { reais } from '../../shared/formato';
import { papeisPorExtenso } from './modelo';
import type { Portal } from './modelo';

const SITUACAO_ESTANDE: Readonly<Record<string, string>> = { reservado: 'Reservado para você', vendido: 'Vendido' };
const SITUACAO_MONTAGEM: Readonly<Record<string, string>> = { pendente: 'faltam documentos', em_analise: 'em análise pela organização', aprovada: 'aprovada', recusada: 'recusada' };
const TIPO_MONTAGEM: Readonly<Record<string, string>> = { basica: 'Montagem básica da feira', montadora_propria: 'Montadora própria', estande_diferente: 'Estande diferente' };

const ate = (iso: string) => new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Fortaleza' }).format(new Date(iso)).replace('.', '');

export function TelaPortal({ api, id, onVoltar }: { api: ApiAreas; id: string; onVoltar: () => void }) {
  const carga = useCarga(async () => {
    const portal = await api.portal(id);
    // O mapa é cortesia para escolher estande; sem ele, o resto do espaço abre igual.
    const livres = (await api.mapa(portal.participacao.evento.slug).catch(() => [])).filter((estande) => estande.situacao === 'livre');
    return { portal, livres };
  }, [api, id]);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [li, setLi] = useState(false);
  const [abrirTexto, setAbrirTexto] = useState(false);
  const [escolhendo, setEscolhendo] = useState(false);

  const fazer = async (chave: string, acao: () => Promise<void>, feito: string) => {
    setOcupado(chave);
    setErro(null);
    setAviso(null);
    try {
      await acao();
      setAviso(feito);
      carga.recarregar();
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível concluir.');
      carga.recarregar();
    } finally {
      setOcupado(null);
    }
  };

  const portal: Portal | undefined = carga.dados?.portal;
  if (!portal) {
    return (
      <Tela titulo="Meu espaço" voltar={onVoltar}>
        {carga.carregando ? <Carregando rotulo="Carregando o seu espaço" /> : null}
        <MensagemErro texto={carga.erro} />
      </Tela>
    );
  }
  const responsavel = portal.participacao.papel === 'responsavel';
  const contrato = portal.contratos.find((candidato) => candidato.situacao === 'enviado') ?? portal.contratos.find((candidato) => candidato.situacao === 'assinado') ?? null;
  const emitidas = portal.equipe.filter((membro) => membro.credencialId && !membro.credencialRevogada).length;
  const livres = carga.dados?.livres ?? [];

  return (
    <Tela titulo={portal.participacao.parceiro} sobretitulo={`${portal.participacao.evento.nome} · você é ${papeisPorExtenso([portal.participacao.papel ?? 'equipe']).toLowerCase()}`} voltar={onVoltar}>
      <MensagemErro texto={erro} />
      <MensagemErro texto={aviso} tom="info" />

      <Secao titulo={portal.pendencias.length ? 'O que fazer agora' : 'Tudo pronto'}>
        {portal.pendencias.length === 0 ? <Paragrafo>Estande, marca, montagem e contrato estão em ordem.</Paragrafo> : null}
        {portal.pendencias.map((pendencia, indice) => <Texto variante="corpoGrande" key={pendencia}>{`${indice + 1}. ${pendencia}`}</Texto>)}
      </Secao>

      <Secao titulo="Estandes e nível">
        <CartaoDeArea
          titulo={portal.resumo.nivel ? `Nível ${portal.resumo.nivel}` : 'Ainda sem nível'}
          linhas={[
            portal.resumo.estandes ? `${portal.resumo.estandes} ${portal.resumo.estandes === 1 ? 'estande vendido' : 'estandes vendidos'}, ${portal.resumo.areaM2} m², ${reais(portal.resumo.investimentoCentavos)}.` : 'O nível é calculado pelos estandes vendidos, depois do contrato assinado.',
            portal.resumo.proximoNivel ? `Faltam ${reais(portal.resumo.proximoNivel.faltamCentavos)} em estandes para o nível ${portal.resumo.proximoNivel.nome}.` : null,
          ]}
        />
        {portal.estandes.map((estande) => (
          <CartaoDeArea key={estande.id} titulo={`Estande ${estande.codigo}`} linhas={[estande.tipo, SITUACAO_ESTANDE[estande.situacao] ?? estande.situacao, estande.situacao === 'reservado' && estande.reservadoAte ? `Reserva vale até ${ate(estande.reservadoAte)}. Sem contrato assinado, o estande volta a ficar livre.` : null, estande.valorCentavos !== null ? reais(estande.valorCentavos) : null]}>
            {responsavel && estande.situacao === 'reservado' ? (
              <Botao variante="texto" rotulo={`Desistir do estande ${estande.codigo}`} carregando={ocupado === estande.id} onPress={() => void fazer(estande.id, () => api.liberar(id, estande.id), `Você desistiu do estande ${estande.codigo}.`)} />
            ) : null}
          </CartaoDeArea>
        ))}
        {responsavel && !escolhendo ? <Botao variante="secundario" rotulo="Escolher estande" onPress={() => setEscolhendo(true)} /> : null}
        {escolhendo ? (
          <>
            <Paragrafo secundario>{livres.length ? 'Estandes livres agora. A reserva vale 48 horas.' : 'Nenhum estande livre no momento.'}</Paragrafo>
            {livres.map((livre) => (
              <CartaoDeArea key={livre.id} titulo={`Estande ${livre.codigo}`} linhas={[`${livre.tipo} · ${livre.larguraM} × ${livre.profundidadeM} m`, reais(livre.precoCentavos)]}>
                <Botao rotulo={`Reservar o estande ${livre.codigo}`} rotuloCarregando="Reservando…" carregando={ocupado === livre.id} onPress={() => void fazer(livre.id, () => api.reservar(id, livre.id), `Estande ${livre.codigo} reservado para você por 48 horas.`)} />
              </CartaoDeArea>
            ))}
            <Botao variante="texto" rotulo="Fechar a lista de estandes" onPress={() => setEscolhendo(false)} />
          </>
        ) : null}
      </Secao>

      <Secao titulo="Contrato">
        {!contrato ? <Paragrafo>A organização ainda não enviou o contrato.</Paragrafo> : null}
        {contrato ? (
          <CartaoDeArea titulo={contrato.situacao === 'assinado' ? 'Contrato assinado' : 'Contrato aguardando assinatura'} linhas={[reais(contrato.valorCentavos), contrato.via === 'aceite_no_app' ? null : 'A assinatura deste contrato é feita fora do app; a organização registra aqui.']}>
            <Botao variante="texto" rotulo={abrirTexto ? 'Esconder o texto do contrato' : 'Ler o contrato'} onPress={() => setAbrirTexto((aberto) => !aberto)} />
            {abrirTexto ? <Texto variante="corpo">{contrato.corpo}</Texto> : null}
            {responsavel && contrato.situacao === 'enviado' && contrato.via === 'aceite_no_app' ? (
              <>
                <CaixaMarcar rotulo="Li o contrato e concordo" marcado={li} onMudar={setLi} />
                <Botao rotulo="Assinar" rotuloCarregando="Assinando…" desabilitado={!li} carregando={ocupado === contrato.id} onPress={() => void fazer(contrato.id, () => api.assinar(contrato.id), 'Contrato assinado. Seus estandes reservados agora são seus.')} />
              </>
            ) : null}
          </CartaoDeArea>
        ) : null}
      </Secao>

      <Secao titulo="Equipe e credenciais">
        <Paragrafo>{portal.resumo.credenciaisDireito ? `${portal.resumo.credenciaisDireito} ${portal.resumo.credenciaisDireito === 1 ? 'credencial' : 'credenciais'}, ${emitidas} ${emitidas === 1 ? 'usada' : 'usadas'}.` : 'As credenciais são liberadas quando o contrato for assinado.'}</Paragrafo>
        {portal.equipe.map((membro) => (
          <CartaoDeArea key={membro.pessoaId} titulo={membro.nome} linhas={[papeisPorExtenso([membro.papel]), membro.credencialId && !membro.credencialRevogada ? 'Credencial emitida.' : 'Sem credencial.']}>
            {responsavel && !(membro.credencialId && !membro.credencialRevogada) ? (
              <Botao variante="secundario" rotulo={`Emitir credencial de ${membro.nome}`} carregando={ocupado === membro.pessoaId} onPress={() => void fazer(membro.pessoaId, () => api.emitirCredencial(id, membro.pessoaId), `Credencial de ${membro.nome} emitida. O QR aparece no app dela.`)} />
            ) : null}
          </CartaoDeArea>
        ))}
      </Secao>

      <Secao titulo="Marca, serviços e montagem">
        <CartaoDeArea titulo="Marca no app" linhas={[portal.perfil ? `${portal.perfil.nomeExibicao} · ${portal.perfil.publicado ? 'publicada' : 'ainda não publicada'}` : 'Ainda não montada.']} />
        <CartaoDeArea titulo="Montagem" linhas={[portal.montagem ? `${TIPO_MONTAGEM[portal.montagem.tipo] ?? portal.montagem.tipo}: ${SITUACAO_MONTAGEM[portal.montagem.situacao] ?? portal.montagem.situacao}.` : 'Ainda não informada.', portal.montagem?.observacao ? `Observação da organização: ${portal.montagem.observacao}` : null]} />
        {portal.pedidos.map((pedido) => <CartaoDeArea key={pedido.id} titulo={pedido.servico} linhas={[`${pedido.quantidade} ${pedido.unidade} · ${reais(pedido.valorCentavos)} · ${pedido.situacao}`]} />)}
        <Paragrafo secundario>Para editar a marca, pedir serviços e enviar o projeto de montagem, use a área web.</Paragrafo>
      </Secao>
    </Tela>
  );
}

