// Lint único para o monorepo. Regras de arquitetura (camadas) ficam em apps/api.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import acessibilidade from './tools/eslint/acessibilidade.mjs';
import arquitetura from './tools/eslint/arquitetura.mjs';

// Primitivas do React Native que têm peça no kit (ADR 0039).
const PRIMITIVAS = ['Text', 'TextInput', 'Pressable', 'TouchableOpacity', 'TouchableHighlight', 'TouchableWithoutFeedback', 'Button', 'ActivityIndicator', 'ImageBackground', 'StatusBar', 'Switch', 'Modal'];
const MENSAGEM_KIT = 'Use a peça do kit (@acessa-evento/ui): Texto, CampoTexto, Tocavel, Botao, Carregando, Foto, ConfirmacaoDestrutiva...';

// Fronteiras do app (ADR 0041). `features/<x>` não importa outra feature;
// `shared` não importa feature nem rota; dado de teste não entra no app.
const FRONTEIRAS = {
  feature: { regex: '^\\.\\./(?!\\.\\./)|/features/', message: 'Uma feature não importa outra (ADR 0041). O que duas features usam vai para src/shared.' },
  shared: { group: ['**/features/**', '**/app/**'], message: 'shared não depende de feature nem de rota (ADR 0041). Inverta: a feature importa de shared.' },
  fixtures: { group: ['**/fixtures', '**/fixtures.ts'], message: 'fixtures.ts é dado de teste; só arquivos .test e src/testes importam.' },
  atalho: { group: ['**/packages/ui/**', '@acessa-evento/ui/src/**'], message: 'Importe o kit só por @acessa-evento/ui (a porta de entrada do pacote).' },
};

function blocosDoApp() {
  const app = 'apps/mobile/src';
  const testes = ['**/*.test.{ts,tsx}', `${app}/testes/**`, '**/fixtures.ts'];
  const imports = (padroes, comImagem) => ['error', {
    paths: [{ name: 'react-native', importNames: comImagem ? [...PRIMITIVAS, 'Image'] : PRIMITIVAS, message: MENSAGEM_KIT }],
    patterns: [FRONTEIRAS.atalho, FRONTEIRAS.fixtures, ...padroes],
  }];
  const pastas = [
    { files: [`${app}/app/**/*.{ts,tsx}`], padroes: [] },
    { files: [`${app}/features/**/*.{ts,tsx}`], padroes: [FRONTEIRAS.feature] },
    { files: [`${app}/shared/**/*.{ts,tsx}`], padroes: [FRONTEIRAS.shared] },
  ];
  return [
    ...pastas.map(({ files, padroes }) => ({ files, ignores: testes, rules: { 'no-restricted-imports': imports(padroes, true) } })),
    // A gravura (xilo) é a única imagem própria do app; ela pode usar <Image>.
    { files: [`${app}/shared/xilo/**/*.tsx`], ignores: testes, rules: { 'no-restricted-imports': imports([FRONTEIRAS.shared], false) } },
    {
      files: [`${app}/**/*.{ts,tsx}`],
      ignores: testes,
      rules: {
        'no-restricted-syntax': ['error',
          { selector: 'Literal[value=/^#[0-9a-fA-F]{3,8}$/]', message: 'Cor só pela cartela do kit (useTema().cartela). Nada de hex solto.' },
          { selector: 'Property[key.name=/^(fontSize|fontWeight|fontFamily|lineHeight)$/]', message: 'Tipo só pelas variantes do <Texto> do kit.' },
          { selector: "VariableDeclarator[init.callee.name='useTema'] > ObjectPattern > Property[key.name='cores']", message: 'Os nomes antigos de cor (cores.ink900...) saíram do app. Leia os papéis da cartela: useTema().cartela.' },
        ],
      },
    },
    {
      // Uma tela por arquivo, com o nome dela (ADR 0041).
      files: [`${app}/features/**/*.tsx`, `${app}/shared/**/*.tsx`],
      ignores: testes,
      plugins: { arquitetura },
      rules: { 'arquitetura/uma-tela-por-arquivo': 'error' },
    },
    {
      // O kit não conhece o app: nada de apps/ nem de pacotes do Expo.
      files: ['packages/ui/src/**/*.{ts,tsx}'],
      rules: { 'no-restricted-imports': ['error', { patterns: [{ group: ['**/apps/**', '@acessa-evento/mobile', 'expo-*'], message: 'O kit não importa o app nem módulos do Expo; o app passa o que precisa por adaptadores (ADR 0039).' }] }] },
    },
  ];
}

export default tseslint.config(
  {
    ignores: ['**/node_modules/**', '**/dist/**', '**/coverage/**', '**/.expo/**', 'apps/mobile/babel.config.js', 'apps/mobile/metro.config.js'],
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    rules: {
      'no-console': 'error',
      eqeqeq: ['error', 'always'],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    // Arquivos CommonJS que o Expo, o Detox, o Jest e o Tailwind carregam com require().
    files: ['apps/mobile/.detoxrc.js', 'apps/mobile/e2e/jest.config.js', 'apps/mobile/fingerprint.config.js', 'apps/mobile/plugins/**/*.js', 'apps/mobile/tailwind.config.js', 'apps/mobile/jest/**/*.js', 'packages/ui/tailwind.preset.cjs'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: { module: 'writable', require: 'readonly', process: 'readonly', __dirname: 'readonly' },
    },
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  {
    // Clean architecture: domínio e aplicação não conhecem infraestrutura.
    files: ['apps/api/src/**/domain/**/*.ts', 'apps/api/src/**/application/**/*.ts'],
    ignores: ['**/*.test.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          { group: ['node:*', 'pg', '**/adapters/**', '**/infra/**', '**/main/**'], message: 'Domínio e aplicação dependem só de portas (interfaces), nunca de infraestrutura.' },
        ],
      }],
    },
  },
  {
    // Acessibilidade na escrita (ADR 0020): toque, campo e imagem sempre com nome.
    files: ['apps/mobile/src/**/*.tsx'],
    plugins: { acessibilidade },
    rules: {
      'acessibilidade/toque-com-papel': 'error',
      'acessibilidade/toque-com-nome': 'error',
      'acessibilidade/campo-com-rotulo': 'error',
      'acessibilidade/imagem-com-descricao': 'error',
    },
  },
  {
    // Nomes por extenso (ADR 0053): quem lê não precisa adivinhar o que é "e", "r" ou "c".
    // A matemática de cor segue a notação das fórmulas (L, a, b), por isso fica de fora.
    files: ['apps/mobile/src/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
    ignores: ['packages/ui/src/cor/**'],
    rules: { 'id-length': ['error', { min: 2, exceptions: ['_'], properties: 'never' }] },
  },
  {
    // Um papel por arquivo (ADR 0054): até 50 linhas de código. Comentário e linha em branco
    // não contam, para ninguém apagar a explicação só para caber. Teste e dado de teste ficam de fora.
    files: ['apps/mobile/src/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}', '**/fixtures.ts', '**/testes/**'],
    rules: { 'max-lines': ['error', { max: 50, skipBlankLines: true, skipComments: true }] },
  },
  {
    // A API segue as mesmas duas regras (ADR 0055). Os testes dela entram quando os nomes curtos chegarem a zero.
    files: ['apps/api/src/**/*.ts'],
    ignores: ['**/*.test.ts'],
    rules: {
      'id-length': ['error', { min: 2, exceptions: ['_'], properties: 'never' }],
      'max-lines': ['error', { max: 50, skipBlankLines: true, skipComments: true }],
    },
  },
  // App móvel: kit como única fonte de interface (ADR 0039) e fronteiras
  // entre pastas (ADR 0041). Cada bloco repete as regras que valem para os
  // seus arquivos, porque no flat config a última ocorrência de uma regra vence.
  ...blocosDoApp(),
);
