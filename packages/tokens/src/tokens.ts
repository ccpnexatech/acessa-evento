// Gerado por scripts/gerar.ts a partir de tokens.json. Não edite à mão.
export const temas = ["light","dark","alto-contraste"] as const;
export type Tema = (typeof temas)[number];

export const cores = {
  "light": {
    "surface000": "#f4f4f6",
    "surface100": "#ffffff",
    "surface200": "#e9e9ed",
    "ink900": "#101312",
    "ink600": "#5d6663",
    "borderHairline": "#dcdce1",
    "borderControl": "#78837f",
    "primary050": "#f4f4f6",
    "primary100": "#e9e9ed",
    "primary600": "#101312",
    "primary700": "#080a09",
    "onPrimary": "#ffffff",
    "accent400": "#fea754",
    "onAccent": "#101312",
    "success100": "#dcf7e2",
    "success700": "#05773b",
    "danger100": "#fee9e3",
    "danger700": "#ad4826",
    "warning100": "#fcedd1",
    "warning700": "#866203",
    "focusRing": "#1b5fd1"
  },
  "dark": {
    "surface000": "#0a0e0d",
    "surface100": "#141a18",
    "surface200": "#212826",
    "ink900": "#eef3f1",
    "ink600": "#98a09e",
    "borderHairline": "#2f3735",
    "borderControl": "#697571",
    "primary050": "#1d201f",
    "primary100": "#303433",
    "primary600": "#e8eceb",
    "primary700": "#cacfcd",
    "onPrimary": "#0a0e0d",
    "accent400": "#feba7e",
    "onAccent": "#0c1311",
    "success100": "#14301c",
    "success700": "#6fc488",
    "danger100": "#3e2016",
    "danger700": "#ef9274",
    "warning100": "#352607",
    "warning700": "#d3a64c",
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
    "primary100": "#e2f3ed",
    "primary600": "#020403",
    "primary700": "#1f2221",
    "onPrimary": "#ffffff",
    "accent400": "#ffc38f",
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
