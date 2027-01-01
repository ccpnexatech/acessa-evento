// Gerado por scripts/gerar.ts a partir de tokens.json. Não edite à mão.
export const temas = ["light","dark","alto-contraste"] as const;
export type Tema = (typeof temas)[number];

export const cores = {
  "light": {
    "surface000": "#f4f4f7",
    "surface100": "#ffffff",
    "surface200": "#e9e9ed",
    "ink900": "#111113",
    "ink600": "#55555c",
    "borderHairline": "#ececf0",
    "borderControl": "#7f7f89",
    "primary050": "#f4f4f7",
    "primary100": "#f0f0f3",
    "primary600": "#111113",
    "primary700": "#111113",
    "onPrimary": "#ffffff",
    "accent400": "#bbc93c",
    "onAccent": "#111113",
    "success100": "#d8f7e6",
    "success700": "#05764e",
    "danger100": "#fee9e8",
    "danger700": "#ae434b",
    "warning100": "#ffead9",
    "warning700": "#995805",
    "focusRing": "#1b5fd1"
  },
  "dark": {
    "surface000": "#0d0d11",
    "surface100": "#18181d",
    "surface200": "#26262c",
    "ink900": "#f1f1f6",
    "ink600": "#9e9ea5",
    "borderHairline": "#35353b",
    "borderControl": "#70707a",
    "primary050": "#1f1f21",
    "primary100": "#323335",
    "primary600": "#ebebee",
    "primary700": "#cdcdd0",
    "onPrimary": "#0d0d11",
    "accent400": "#c8d563",
    "onAccent": "#111117",
    "success100": "#0d3021",
    "success700": "#5fc595",
    "danger100": "#3e1e1f",
    "danger700": "#f08e90",
    "warning100": "#3a230c",
    "warning700": "#e39c58",
    "focusRing": "#8ab4ff"
  },
  "alto-contraste": {
    "surface000": "#ffffff",
    "surface100": "#ffffff",
    "surface200": "#eeeeee",
    "ink900": "#000000",
    "ink600": "#2e2e2e",
    "borderHairline": "#000000",
    "borderControl": "#000000",
    "primary050": "#ffffff",
    "primary100": "#ededfc",
    "primary600": "#030304",
    "primary700": "#212124",
    "onPrimary": "#ffffff",
    "accent400": "#cedd46",
    "onAccent": "#000000",
    "success100": "#ffffff",
    "success700": "#005725",
    "danger100": "#ffffff",
    "danger700": "#7c2621",
    "warning100": "#ffffff",
    "warning700": "#624001",
    "focusRing": "#0000ee"
  }
} as const;
export type NomeCor = keyof (typeof cores)['light'];

export const espaco = {
  "1": 4,
  "2": 8,
  "3": 12,
  "4": 16,
  "6": 24,
  "8": 32,
  "12": 48
} as const;
export const raio = {
  "sm": 6,
  "md": 12,
  "lg": 20,
  "pill": 999
} as const;
export const tamanho = {
  "touchMin": 48,
  "touchLg": 56,
  "icon": 24,
  "bpMedium": 600,
  "bpExpanded": 840
} as const;
export const tipografia = {
  "display": {
    "familia": "display",
    "tamanho": 32,
    "alturaLinha": 38,
    "peso": "700"
  },
  "titleLg": {
    "familia": "display",
    "tamanho": 24,
    "alturaLinha": 30,
    "peso": "600"
  },
  "title": {
    "familia": "display",
    "tamanho": 20,
    "alturaLinha": 26,
    "peso": "600"
  },
  "bodyLg": {
    "familia": "sans",
    "tamanho": 18,
    "alturaLinha": 26,
    "peso": "400"
  },
  "body": {
    "familia": "sans",
    "tamanho": 16,
    "alturaLinha": 24,
    "peso": "400"
  },
  "bodyStrong": {
    "familia": "sans",
    "tamanho": 16,
    "alturaLinha": 24,
    "peso": "700"
  },
  "label": {
    "familia": "sans",
    "tamanho": 14,
    "alturaLinha": 20,
    "peso": "700"
  },
  "caption": {
    "familia": "sans",
    "tamanho": 14,
    "alturaLinha": 20,
    "peso": "400"
  }
} as const;
