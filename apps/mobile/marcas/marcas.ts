/**
 * Marcas white-label (ADR 0035): a mesma base de código gera um app por marca.
 *
 * A marca é escolhida no build pela variável MARCA (padrão: acessa-evento) e muda
 * só o que a loja e o sistema veem: nome, pacote Android, esquema de link e
 * ícone. O evento que cada marca abre vem do perfil do eas.json (EXPO_PUBLIC_EVENTO). Código, telas e regras de acessibilidade são os mesmos.
 *
 * Para criar uma marca: acrescente uma entrada em MARCAS, os ícones em
 * marcas/<id>/ e um ambiente `android-<id>` no GitHub com o keystore
 * (docs/release-android.md). O teste src/testes/marcas.test.ts barra pacote
 * repetido, ícone faltando e cor de fundo inválida.
 */
import type { ExpoConfig } from 'expo/config';

export interface Icones {
  /** Ícone de 1024×1024 (iOS, loja e fallback). */
  readonly icone: string;
  /** Camadas do ícone adaptativo do Android (foreground 512×512 com margem segura). */
  readonly frente: string;
  readonly fundo: string;
  readonly monocromatico: string;
  /** Cor sólida atrás do ícone adaptativo, em #RRGGBB. */
  readonly corFundo: string;
}

export interface Marca {
  readonly id: string;
  /** Nome exibido embaixo do ícone e na loja. */
  readonly nome: string;
  /** applicationId do Android: muda por marca para as duas conviverem no aparelho e na Play. */
  readonly pacote: string;
  /** Esquema de deep link (sem "://"). */
  readonly esquema: string;
  readonly icones: Icones;
}

export const MARCA_PADRAO = 'acessa-evento';

export const MARCAS: Readonly<Record<string, Marca>> = {
  'acessa-evento': {
    id: 'acessa-evento',
    nome: 'Acessa Evento',
    pacote: 'br.com.ccpnexatech.acessaevento',
    esquema: 'acessaevento',
    // A marca original usa os ícones que já estavam em assets/.
    icones: {
      icone: './assets/icon.png',
      frente: './assets/android-icon-foreground.png',
      fundo: './assets/android-icon-background.png',
      monocromatico: './assets/android-icon-monochrome.png',
      corFundo: '#E6F4FE',
    },
  },
  'feira-viva': {
    id: 'feira-viva',
    nome: 'Feira Viva',
    pacote: 'br.com.ccpnexatech.feiraviva',
    esquema: 'feiraviva',
    icones: {
      icone: './marcas/feira-viva/icon.png',
      frente: './marcas/feira-viva/android-icon-foreground.png',
      fundo: './marcas/feira-viva/android-icon-background.png',
      monocromatico: './marcas/feira-viva/android-icon-monochrome.png',
      corFundo: '#FFF4E0',
    },
  },
};

/** Lê a marca pelo id; id desconhecido para o build em vez de cair na marca padrão em silêncio. */
export function marcaPorId(id: string | undefined): Marca {
  const chave = (id ?? '').trim() || MARCA_PADRAO;
  const marca = MARCAS[chave];
  if (!marca) {
    throw new Error(`Marca "${chave}" não existe. Marcas disponíveis: ${Object.keys(MARCAS).join(', ')}.`);
  }
  return marca;
}

/** Aplica a marca por cima da configuração do app.json, sem tocar no resto. */
export function aplicarMarca(base: ExpoConfig, marca: Marca): ExpoConfig {
  const { icones } = marca;
  return {
    ...base,
    name: marca.nome,
    scheme: marca.esquema,
    icon: icones.icone,
    ios: { ...base.ios, bundleIdentifier: marca.pacote },
    android: {
      ...base.android,
      package: marca.pacote,
      adaptiveIcon: {
        ...base.android?.adaptiveIcon,
        backgroundColor: icones.corFundo,
        foregroundImage: icones.frente,
        backgroundImage: icones.fundo,
        monochromeImage: icones.monocromatico,
      },
    },
    extra: { ...base.extra, marca: marca.id },
  };
}
