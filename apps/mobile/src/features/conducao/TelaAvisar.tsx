/** Avisar o público (ADR 0058): o aviso aparece no alto como vai chegar, e quatro situações já trazem o texto começado. */
import { useState } from 'react';
import { View } from 'react-native';
import { arteDoEvento, ARTES, Botao, CampoTexto, EstadoTela, GradeDeOpcoes, MensagemErro, Miniatura, PaginaColorida, Secao, Tela, Texto } from '@acessa-evento/ui';
import { useEnvio } from '../../shared/hooks/useEnvio';
import type { ApiConducao } from './api';
import { MODELOS_DE_AVISO } from './avisos';
import type { EventoConduzido } from './modelo';

interface Props {
  readonly evento: EventoConduzido;
  readonly api: Pick<ApiConducao, 'criarItem'>;
  readonly onVoltar: () => void;
}

export function TelaAvisar({ evento, api, onVoltar }: Props) {
  const [modelo, setModelo] = useState(MODELOS_DE_AVISO[0]);
  const [titulo, setTitulo] = useState(MODELOS_DE_AVISO[0].titulo);
  const [corpo, setCorpo] = useState('');
  const [mandou, setMandou] = useState(false);
  const envio = useEnvio();
  const cores = ARTES[arteDoEvento(evento.arte, evento.tipo)];
  const total = evento.confirmados ?? 0;
  const escolher = (rotulo: string) => { const novo = MODELOS_DE_AVISO.find((opcao) => opcao.rotulo === rotulo) ?? MODELOS_DE_AVISO[0]; setModelo(novo); setTitulo(novo.titulo); };
  const mandar = () => {
    if (titulo.trim().length < 3 || corpo.trim().length < 3) return envio.setErro('Escreva o que mudou, em poucas palavras.');
    void envio.enviar(async () => { await api.criarItem(evento.slug, 'avisos', { titulo: titulo.trim(), corpo: corpo.trim(), urgente: modelo.urgente }); setMandou(true); });
  };
  if (mandou) return <Tela titulo="Aviso enviado" rodape={<Botao rotulo="Concluir" onPress={onVoltar} />}><EstadoTela tipo="sucesso" titulo="Já está no celular de quem vai" texto="Ele aparece em Avisos, no app de quem tem ingresso." /></Tela>;
  const topo = (
    <View className="gap-[14px] px-4 pb-[26px]">
      <Texto variante="manchete" accessibilityRole="header" className="px-2" style={{ color: cores.texto }}>Avisar o público</Texto>
      <View accessible accessibilityLabel={`Como vai chegar: ${titulo || 'Assunto'}. ${corpo || 'O recado aparece aqui'}`} className="flex-row gap-3 rounded-bloco bg-superficie p-[13px]">
        <Miniatura arte={evento.arte} tipo={evento.tipo} tamanho={42} />
        <View className="flex-1 gap-0.5">
          <Texto variante="subtitulo">{titulo || 'Assunto'}</Texto>
          <Texto variante="legenda" tom="suave">{corpo || 'O recado aparece aqui'}</Texto>
          <Texto variante="legenda" tom="suave">{evento.nome}</Texto>
        </View>
      </View>
    </View>
  );
  return (
    <PaginaColorida cor={cores.fundo} voltar={onVoltar} rotuloVoltar="Fechar" topo={topo} rodape={<Botao rotulo={total === 1 ? 'Avisar 1 pessoa' : `Avisar ${total} pessoas`} carregando={envio.enviando} rotuloCarregando="Avisando…" onPress={mandar} />}>
      <Secao titulo="O que aconteceu?">
        <GradeDeOpcoes rotulo="O que aconteceu" opcoes={MODELOS_DE_AVISO.map(({ rotulo }) => ({ valor: rotulo, rotulo }))} escolhida={modelo.rotulo} aoEscolher={escolher} />
      </Secao>
      <CampoTexto rotulo="Assunto" value={titulo} onChangeText={setTitulo} maxLength={80} />
      <CampoTexto rotulo="Recado" dica={modelo.dica} value={corpo} onChangeText={setCorpo} multiline maxLength={500} />
      <MensagemErro texto={envio.erro} />
    </PaginaColorida>
  );
}
