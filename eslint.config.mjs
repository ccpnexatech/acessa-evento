// Lint único para o monorepo. Regras de arquitetura (camadas) ficam em apps/api.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import acessibilidade from './tools/eslint/acessibilidade.mjs';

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
    // Arquivos CommonJS que o Expo, o Detox e o Jest carregam com require().
    files: ['apps/mobile/.detoxrc.js', 'apps/mobile/e2e/jest.config.js', 'apps/mobile/fingerprint.config.js', 'apps/mobile/plugins/**/*.js'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: { module: 'writable', require: 'readonly', process: 'readonly' },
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
    // Kit como única fonte de interface (ADR 0039): texto, toque, campo e cor
    // vêm de @acessa-evento/ui. Nada de primitiva crua nem cor ou tamanho solto.
    files: ['apps/mobile/src/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}', 'apps/mobile/src/testes/**'],
    rules: {
      'no-restricted-imports': ['error', {
        paths: [{
          name: 'react-native',
          importNames: ['Text', 'TextInput', 'Pressable', 'TouchableOpacity', 'TouchableHighlight', 'TouchableWithoutFeedback', 'Button', 'ActivityIndicator', 'ImageBackground', 'StatusBar', 'Switch', 'Modal'],
          message: 'Use a peça do kit (@acessa-evento/ui): Texto, CampoTexto, Tocavel, Botao, Carregando, ConfirmacaoDestrutiva...',
        }],
      }],
      'no-restricted-syntax': ['error',
        { selector: 'Literal[value=/^#[0-9a-fA-F]{3,8}$/]', message: 'Cor só pela cartela do kit (useTema().cartela). Nada de hex solto.' },
        { selector: 'Property[key.name=/^(fontSize|fontWeight|fontFamily|lineHeight)$/]', message: 'Tipo só pelas variantes do <Texto> do kit.' },
      ],
    },
  },
  {
    // A gravura (xilo) é a única imagem própria do app; foto passa pelo <Foto> do kit.
    files: ['apps/mobile/src/**/*.tsx'],
    ignores: ['**/*.test.tsx', 'apps/mobile/src/testes/**', 'apps/mobile/src/shared/xilo/**'],
    rules: {
      'no-restricted-imports': ['error', {
        paths: [{
          name: 'react-native',
          importNames: ['Text', 'TextInput', 'Pressable', 'TouchableOpacity', 'TouchableHighlight', 'TouchableWithoutFeedback', 'Button', 'ActivityIndicator', 'ImageBackground', 'StatusBar', 'Switch', 'Modal', 'Image'],
          message: 'Use a peça do kit (@acessa-evento/ui): Texto, CampoTexto, Tocavel, Botao, Carregando, Foto, ConfirmacaoDestrutiva...',
        }],
      }],
    },
  },
);
