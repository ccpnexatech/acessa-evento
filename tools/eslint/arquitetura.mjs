/**
 * Regras próprias de arquitetura do app (ADR 0041): o nome do arquivo diz o
 * que ele tem. Uma tela por arquivo, e o arquivo leva o nome dela.
 */
const NOME_DE_TELA = /^(Tela|Fluxo)[A-Z]/;

/** Nome do arquivo sem pasta nem extensão. */
const base = (caminho) => caminho.split(/[\\/]/).pop().replace(/\.[^.]+$/, '');

export default {
  meta: { name: 'arquitetura' },
  rules: {
    'uma-tela-por-arquivo': {
      meta: {
        type: 'problem',
        schema: [],
        messages: {
          varias: 'Este arquivo exporta {{n}} telas ({{nomes}}). Uma tela por arquivo: crie Tela<Nome>.tsx para cada uma (ADR 0041).',
          nomeDoArquivo: 'A tela {{tela}} mora num arquivo chamado "{{arquivo}}". O arquivo leva o nome da tela: {{tela}}.tsx (ADR 0041).',
        },
      },
      create(ctx) {
        const telas = [];
        const registrar = (id) => {
          if (id && NOME_DE_TELA.test(id.name)) telas.push(id);
        };
        return {
          'ExportNamedDeclaration > FunctionDeclaration': (no) => registrar(no.id),
          'ExportNamedDeclaration > VariableDeclaration > VariableDeclarator': (no) => registrar(no.id.type === 'Identifier' ? no.id : null),
          'Program:exit'() {
            if (telas.length > 1) {
              ctx.report({ node: telas[1], messageId: 'varias', data: { n: String(telas.length), nomes: telas.map((t) => t.name).join(', ') } });
              return;
            }
            const [tela] = telas;
            const arquivo = base(ctx.filename);
            if (tela && arquivo !== tela.name) ctx.report({ node: tela, messageId: 'nomeDoArquivo', data: { tela: tela.name, arquivo } });
          },
        };
      },
    },
  },
};
