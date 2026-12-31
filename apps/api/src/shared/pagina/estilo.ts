/** CSS das páginas públicas (evento e certificado), com as cores da cartela do kit. */
export const ESTILO = [
  // Cartela "poente" do kit, claro e escuro (packages/ui/src/cor/poente.ts).
  ':root{color-scheme:light dark;--fundo:#fdeef0;--texto:#24060f;--suave:#6f4451;--marca:#4a0f2e;--sobre:#ffffff}',
  '@media (prefers-color-scheme:dark){:root{--fundo:#1c0711;--texto:#fdeef0;--suave:#d3abb6;--marca:#f7c9d3;--sobre:#2b0719}}',
  '*{box-sizing:border-box}body{margin:0;background:var(--fundo);color:var(--texto);font:18px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}',
  'main{max-width:560px;margin:0 auto;padding:24px 20px 48px}',
  'img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:16px}',
  'h1{font-size:2.2rem;line-height:1.15;letter-spacing:-.02em;margin:24px 0 8px}',
  'p{margin:0 0 12px}.suave{color:var(--suave)}',
  'ul{padding-left:1.2em;margin:0 0 24px}h2{font-size:1.2rem;margin:24px 0 8px}',
  '.botao{display:block;text-align:center;background:var(--marca);color:var(--sobre);font-weight:700;text-decoration:none;padding:16px;border-radius:999px;min-height:56px;margin-top:24px}',
  '.botao:focus-visible{outline:3px solid var(--texto);outline-offset:3px}',
].join('');
