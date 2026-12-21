/** CSS da página pública do evento, com as cores da cartela do kit. */
export const ESTILO = [
  // Cartela padrão do kit (chave "petroleo"), claro e escuro, gerada por packages/ui/src/cor/gerar.ts.
  ':root{color-scheme:light dark;--fundo:#f4f7f8;--texto:#0b1315;--suave:#5c6567;--marca:#0a5c69;--sobre:#ffffff}',
  '@media (prefers-color-scheme:dark){:root{--fundo:#090e0f;--texto:#edf3f4;--suave:#98a0a2;--marca:#7ec4d3;--sobre:#090e0f}}',
  '*{box-sizing:border-box}body{margin:0;background:var(--fundo);color:var(--texto);font:18px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}',
  'main{max-width:560px;margin:0 auto;padding:24px 20px 48px}',
  'img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:16px}',
  'h1{font-size:2.2rem;line-height:1.15;letter-spacing:-.02em;margin:24px 0 8px}',
  'p{margin:0 0 12px}.suave{color:var(--suave)}',
  'ul{padding-left:1.2em;margin:0 0 24px}h2{font-size:1.2rem;margin:24px 0 8px}',
  '.botao{display:block;text-align:center;background:var(--marca);color:var(--sobre);font-weight:700;text-decoration:none;padding:16px;border-radius:999px;min-height:56px;margin-top:24px}',
  '.botao:focus-visible{outline:3px solid var(--texto);outline-offset:3px}',
].join('');
