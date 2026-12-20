/**
 * Ícones do kit: um conjunto fechado de traço fino (Material Community,
 * versão contorno). Ícone nunca vem sozinho quando informa algo: o rótulo
 * fica escrito ao lado, e o ícone sai do leitor de tela.
 */
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useTema } from '../../tema/ProvedorKit.tsx';

export const icones = {
  agenda: 'calendar-blank-outline',
  ingresso: 'ticket-outline',
  ajuda: 'help-circle-outline',
  voltar: 'arrow-left',
  fechar: 'close',
  certo: 'check',
  copiar: 'content-copy',
  aviso: 'alert-outline',
  semInternet: 'wifi-off',
  cadeado: 'lock-outline',
  pessoa: 'account-outline',
  equipe: 'account-group-outline',
  local: 'map-marker-outline',
  mapa: 'map-outline',
  hora: 'clock-outline',
  buscar: 'magnify',
  favorito: 'star-outline',
  favoritado: 'star',
  camera: 'camera-outline',
  leitor: 'qrcode-scan',
  sair: 'logout',
  excluir: 'trash-can-outline',
  baixar: 'download-outline',
  ajustes: 'cog-outline',
  seguir: 'chevron-right',
  info: 'information-outline',
  sucesso: 'check-circle-outline',
  erro: 'close-circle-outline',
  avisos: 'bell-outline',
  abrirFora: 'open-in-new',
  libras: 'sign-language',
  semDegraus: 'wheelchair-accessibility',
  legenda: 'closed-caption-outline',
  audio: 'ear-hearing',
  verificado: 'shield-check-outline',
  estande: 'storefront-outline',
  credencial: 'badge-account-outline',
  documento: 'file-document-outline',
  mais: 'plus',
  menos: 'minus',
  atualizar: 'refresh',
  compartilhar: 'share-variant-outline',
  inicio: 'home-outline',
  explorar: 'compass-outline',
  organizar: 'calendar-plus',
  editar: 'pencil-outline',
  termo: 'tag-outline',
  aparencia: 'palette-outline',
  movimento: 'motion-outline',
  congresso: 'microphone-variant',
  festival: 'party-popper',
  show: 'music-note-outline',
  curso: 'school-outline',
  esporte: 'run',
  cultura: 'drama-masks',
} as const;
export type NomeIcone = keyof typeof icones;

export function Icone({ nome, tamanho = 24, cor }: { readonly nome: NomeIcone; readonly tamanho?: number; readonly cor?: string }) {
  const { cartela } = useTema();
  return (
    <MaterialCommunityIcons
      name={icones[nome]}
      size={tamanho}
      color={cor ?? cartela.texto}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID={`icone-${nome}`}
    />
  );
}
