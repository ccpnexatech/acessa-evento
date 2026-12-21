/** Título grande que rola com o conteúdo, com o sobretítulo opcional (nome do evento, passo 2 de 3). */
import { StyleSheet, View } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { Texto, Titulo } from '../base/Texto.tsx';

interface Props {
  readonly titulo: string;
  readonly sobretitulo?: string | undefined;
  /** Tela raiz (aba) abre com o título em `display`; tela com Voltar, com o título de tela. */
  readonly raiz: boolean;
}

export function CabecalhoDaTela({ titulo, sobretitulo, raiz }: Props) {
  return (
    <View style={estilos.cabecalho}>
      {sobretitulo ? <Texto variante="rotulo" tom="suave">{sobretitulo}</Texto> : null}
      <Titulo variante={raiz ? 'display' : 'tituloGrande'}>{titulo}</Titulo>
    </View>
  );
}

const estilos = StyleSheet.create({ cabecalho: { gap: espaco['1'], paddingTop: espaco['2'] } });
