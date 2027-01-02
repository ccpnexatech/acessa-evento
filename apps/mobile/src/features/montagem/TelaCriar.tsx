/** Criar um evento é só isto: o nome e o tipo. O ingresso vai se desenhando em cima enquanto a pessoa escreve (ADR 0060). */
import { useState } from 'react';
import { View } from 'react-native';
import { BilheteDoRascunho, BotaoRedondo, Botao, CampoTexto, ComFolha, ComoFunciona, GradeDeOpcoes, MensagemErro, Tela, Titulo } from '@acessa-evento/ui';
import type { NomeDaArte } from '@acessa-evento/ui';
import { useEnvio } from '../../shared/hooks/useEnvio';
import type { ApiDeCriar } from './apiDeCriar';
import { guiaDa } from './textos';
import { TIPOS } from './textos/tipos';

interface Props {
  readonly api: ApiDeCriar;
  /** Vira o nome de quem organiza, quando é o primeiro evento da pessoa. */
  readonly quemCria: string;
  readonly onCriado: (slug: string) => void;
  readonly onSair: () => void;
}

export function TelaCriar({ api, quemCria, onCriado, onSair }: Props) {
  const [nome, setNome] = useState('');
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const [vendo, setVendo] = useState(false);
  const { enviando, erro, setErro, enviar } = useEnvio();
  const tipo = TIPOS.find(({ id }) => id === escolhido);
  const limpo = nome.trim();
  const guia = guiaDa('criar');
  const criar = () => {
    if (limpo.length < 3) return setErro('Escreva o nome, com 3 letras ou mais.');
    if (!tipo) return setErro('Escolha o tipo de evento.');
    void enviar(async () => onCriado(await api.criar(limpo, tipo, quemCria)));
  };
  return (
    <ComFolha folha={vendo && guia ? <ComoFunciona guia={guia} arte={tipo?.arte ?? 'arcos'} botao="Fazer o meu" aoSeguir={() => setVendo(false)} aoFechar={() => setVendo(false)} /> : null}>
      <Tela titulo="Novo evento" voltar={onSair} rotuloVoltar="Fechar" capa={<BilheteDoRascunho nome={limpo} arte={(tipo?.arte ?? null) as NomeDaArte | null} />}
        acao={<BotaoRedondo icone="ajuda" rotulo="Como funciona" onPress={() => setVendo(true)} />}
        rodape={<><MensagemErro texto={erro} /><Botao rotulo="Criar" rotuloCarregando="Criando…" carregando={enviando} onPress={criar} /></>}>
        <View className="mt-3 gap-[18px]">
          <Titulo className="px-1">Qual é o nome do evento?</Titulo>
          <CampoTexto rotulo="Nome do evento" rotuloNoTitulo value={nome} onChangeText={(novo) => { setNome(novo); setErro(null); }} onSubmitEditing={criar} placeholder="Escreva o nome" maxLength={60} autoComplete="off" returnKeyType="done" />
          <GradeDeOpcoes rotulo="Tipo de evento" opcoes={TIPOS.map(({ id, nome: rotulo }) => ({ valor: id, rotulo }))} escolhida={escolhido} aoEscolher={(valor) => { setEscolhido(valor); setErro(null); }} />
        </View>
      </Tela>
    </ComFolha>
  );
}
