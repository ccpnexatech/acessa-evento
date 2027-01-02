/** A mesma folha que sobe, numa janela própria: serve a quem está no meio de uma tela e precisa cobrir tudo, com a navegação junto. */
import { Modal } from 'react-native';
import { FolhaQueSobe } from './FolhaQueSobe.tsx';
import type { PropsDaFolha } from './FolhaQueSobe.tsx';

export function FolhaEmJanela({ aberta, ...folha }: PropsDaFolha & { readonly aberta: boolean }) {
  return <Modal visible={aberta} transparent statusBarTranslucent onRequestClose={folha.onFechar}>{aberta ? <FolhaQueSobe {...folha} /> : null}</Modal>;
}
