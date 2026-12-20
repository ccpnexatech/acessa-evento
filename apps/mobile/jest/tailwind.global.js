/**
 * Compila o Tailwind do app uma vez por rodada do Jest (ADR 0049). Os testes
 * passam a ver as classes como estilo, e o auditor de acessibilidade mede
 * tamanho de toque e contraste das peças escritas com className.
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const postcss = require('postcss');
const tailwind = require('tailwindcss');

module.exports = async function compilarTailwind() {
  const configuracao = require(path.join(__dirname, '..', 'tailwind.config.js'));
  const conteudo = configuracao.content.map((padrao) => path.join(__dirname, '..', padrao));
  const { css } = await postcss([tailwind({ ...configuracao, content: conteudo })]).process('@tailwind base;@tailwind components;@tailwind utilities;', { from: undefined });
  const arquivo = path.join(os.tmpdir(), `acessa-tailwind-${process.pid}.css`);
  fs.writeFileSync(arquivo, css);
  process.env.ACESSA_TAILWIND_CSS = arquivo;
};
