import type { Rule } from 'eslint';

declare const plugin: {
  meta: { name: string };
  rules: Record<'uma-tela-por-arquivo', Rule.RuleModule>;
};
export default plugin;
