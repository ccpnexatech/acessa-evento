/** Título grande que rola com o conteúdo, com o sobretítulo opcional (nome do evento, passo 2 de 3). */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Texto, Titulo } from '../base/Texto.tsx';

interface Props {
  readonly titulo: string;
  readonly sobretitulo?: string | undefined;
  readonly texto?: string | undefined;
  /** Tela raiz (aba) abre com o título em `display`; tela com Voltar, com o título de tela. */
  readonly raiz: boolean;
  /** Na aba, os botões ficam ao lado do título e rolam com ele. */
  readonly acao?: ReactNode;
}

export function CabecalhoDaTela({ titulo, sobretitulo, texto, raiz, acao }: Props) {
  return (
    <View style={[estilos.cabecalho, raiz ? null : estilos.interna]}>
      {sobretitulo ? <Texto variante="legenda" tom="suave">{sobretitulo}</Texto> : null}
      <Titulo variante={raiz ? 'display' : 'tituloGrande'}>{titulo}</Titulo>
      {acao ? <View style={estilos.acao}>{acao}</View> : null}
      {texto ? <Texto variante="corpoGrande" tom="suave" style={estilos.texto}>{texto}</Texto> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  cabecalho: { gap: 2 },
  interna: { paddingHorizontal: 4 },
  acao: { position: 'absolute', right: -4, top: -8, flexDirection: 'row', gap: 8 },
  texto: { marginTop: 8 },
});
