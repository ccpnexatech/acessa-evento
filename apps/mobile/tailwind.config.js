/** Tailwind do app (ADR 0049): as cores, fontes, raios e sombras vêm do preset do kit. */
const kit = require('@acessa-evento/ui/tailwind');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}', '../../packages/ui/src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset'), kit],
};
