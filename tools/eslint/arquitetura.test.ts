import { describe, it } from 'node:test';
import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import plugin from './arquitetura.mjs';

RuleTester.describe = describe;
RuleTester.it = it;
const t = new RuleTester({ languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } } });

t.run('uma-tela-por-arquivo', plugin.rules['uma-tela-por-arquivo'], {
  valid: [
    { code: 'export function TelaAgenda() { return null; }', filename: 'features/agenda/TelaAgenda.tsx' },
    { code: 'export function FluxoAcesso() { return null; }\nfunction TelaInterna() { return null; }', filename: 'features/acesso/FluxoAcesso.tsx' },
    { code: 'export function TelaEntrar() {}\nexport function Botao() {}', filename: 'features/acesso/TelaEntrar.tsx' },
    { code: 'export function CartaoEvento() { return null; }', filename: 'features/inscricao/componentes.tsx' },
  ],
  invalid: [
    { code: 'export function TelaAgenda() {}\nexport function TelaDetalhe() {}', filename: 'features/agenda/telas.tsx', errors: [{ messageId: 'varias' }] },
    { code: 'export const TelaHoje = () => null;', filename: 'features/areas/telas.tsx', errors: [{ messageId: 'nomeDoArquivo' }] },
  ],
});
