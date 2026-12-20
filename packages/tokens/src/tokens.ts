// Gerado por scripts/gerar.ts a partir de tokens.json. Não edite à mão.
export const temas = ["light","dark","alto-contraste"] as const;
export type Tema = (typeof temas)[number];

export const cores = {
  "light": {
    "surface000": "#f4f7f8",
    "surface100": "#ffffff",
    "surface200": "#e4ebed",
    "ink900": "#0b1315",
    "ink600": "#5c6567",
    "borderHairline": "#d7e0e2",
    "borderControl": "#778385",
    "primary050": "#e5f7fb",
    "primary100": "#caf0f8",
    "primary600": "#0a5c69",
    "primary700": "#044550",
    "onPrimary": "#ffffff",
    "accent400": "#f9ac26",
    "onAccent": "#0b1315",
    "success100": "#daf7e3",
    "success700": "#057743",
    "danger100": "#fee9e6",
    "danger700": "#ae453d",
    "warning100": "#fbedd1",
    "warning700": "#846301",
    "focusRing": "#1b5fd1"
  },
  "dark": {
    "surface000": "#090e0f",
    "surface100": "#131a1b",
    "surface200": "#20282a",
    "ink900": "#edf3f4",
    "ink600": "#98a0a2",
    "borderHairline": "#2f3739",
    "borderControl": "#687477",
    "primary050": "#0c2328",
    "primary100": "#0a3942",
    "primary600": "#7ec4d3",
    "primary700": "#a0d9e5",
    "onPrimary": "#090e0f",
    "accent400": "#ffbd5c",
    "onAccent": "#0b1315",
    "success100": "#12301e",
    "success700": "#6ac48c",
    "danger100": "#3e1f1b",
    "danger700": "#f08f84",
    "warning100": "#342707",
    "warning700": "#d0a84b",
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
    "primary100": "#e0f2f6",
    "primary600": "#023e48",
    "primary700": "#00272e",
    "onPrimary": "#ffffff",
    "accent400": "#ffc575",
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
