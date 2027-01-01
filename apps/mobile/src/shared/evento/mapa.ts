/** Abre o lugar no mapa do celular. O endereço já é público na página do evento. */
import { Linking } from 'react-native';

export const abrirNoMapa = (local: string, endereco?: string | null): void =>
  void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([local, endereco].filter(Boolean).join(', '))}`);
