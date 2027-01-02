/** Avisar o público: o aviso aparece no alto como vai chegar, e a pessoa só diz o que aconteceu e para quem (ADR 0060). */
import { useState } from 'react';
import { arteDoEvento, ARTES, Botao, CampoTexto, ComFolha, FolhaQueSobe, GradeDeOpcoes, PaginaColorida, Secao } from '@acessa-evento/ui';
import { useCarga } from '../../shared/hooks/useCarga';
import { useEnvio } from '../../shared/hooks/useEnvio';
import type { ApiConducao, ParaQuem } from './api';
import { AvisoComoChega } from './AvisoComoChega';
import type { EventoCuidado } from './modelo';
import { pessoasEscritas } from './mudanca';
import { ParaQuemVai } from './ParaQuemVai';
import { gruposDoAviso, MODELOS } from './recados';

interface Props { readonly evento: EventoCuidado; readonly api: Pick<ApiConducao, 'avisar' | 'pessoas'>; readonly onVoltar: () => void }

export function TelaAvisar({ evento, api, onVoltar }: Props) {
  const [nome, setNome] = useState('Mudou a sala');
  const [frase, setFrase] = useState('');
  const [para, setPara] = useState<ParaQuem>('todos');
  const [confirmando, setConfirmando] = useState(false);
  const [foi, setFoi] = useState(false);
  const { dados: pessoas } = useCarga(() => api.pessoas(evento.slug, ''), [api, evento.slug]);
  const { enviando, erro, enviar } = useEnvio();
  const modelo = MODELOS.find((outro) => outro.nome === nome) ?? MODELOS[0];
  const grupos = gruposDoAviso(pessoas ?? [], evento.confirmados ?? 0);
  const total = grupos.find(({ valor }) => valor === para)?.total ?? 0;
  const corpo = frase.trim();
  const mandar = () => void enviar(async () => { await api.avisar(evento.slug, { titulo: modelo?.titulo ?? nome, corpo, para, urgente: modelo?.urgente ?? false }); setConfirmando(false); setFoi(true); });
  const rodape = foi ? <Botao rotulo="Voltar ao evento" onPress={onVoltar} /> : <Botao rotulo={`Avisar ${pessoasEscritas(total)}`} desabilitado={corpo.length < 3} onPress={() => setConfirmando(true)} />;
  return (
    <ComFolha folha={confirmando ? <FolhaQueSobe titulo={`${pessoasEscritas(total)} ${total === 1 ? 'vai' : 'vão'} receber agora`} texto="Depois de enviado, não dá para apagar. Dá para mandar outro corrigindo." onFechar={() => setConfirmando(false)} botao="Enviar agora" aoConfirmar={mandar} carregando={enviando} erro={erro} outro="Voltar" aoOutro={() => setConfirmando(false)} /> : null}>
      <PaginaColorida cor={ARTES[arteDoEvento(evento.arte, evento.tipo)].fundo} voltar={onVoltar} rotuloVoltar="Fechar" rodape={rodape}
        topo={<AvisoComoChega evento={evento} titulo={foi ? 'Aviso enviado' : 'Avisar o público'} assunto={modelo?.titulo ?? nome} corpo={corpo || 'Sua frase aparece aqui'} />}>
        {foi ? <ParaQuemVai enviado total={total} /> : (
          <>
            <Secao titulo="O que aconteceu?">
              <GradeDeOpcoes rotulo="O que aconteceu" opcoes={MODELOS.map((outro) => ({ valor: outro.nome, rotulo: outro.nome }))} escolhida={nome} aoEscolher={setNome} />
              <CampoTexto rotulo="Escreva o aviso" rotuloNoTitulo value={frase} onChangeText={setFrase} placeholder={modelo?.exemplo} maxLength={120} />
            </Secao>
            <ParaQuemVai grupos={grupos} escolhido={para} aoEscolher={setPara} />
          </>
        )}
      </PaginaColorida>
    </ComFolha>
  );
}
