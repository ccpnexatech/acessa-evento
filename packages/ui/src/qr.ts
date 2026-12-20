/**
 * O QR é sempre preto no branco, em qualquer tema e evento: leitores de
 * câmera e de portão leem melhor assim, e o tema escuro mantém o quadro claro.
 */
export const QR = { fundo: '#ffffff', modulo: '#000000' } as const;
