import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import prettier from 'eslint-config-prettier';

const layerRestrictions = [
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    forbidden: ['@features/*', '@widgets/*', '@app/*', '@/features/*', '@/widgets/*', '@/app/*'],
  },
  {
    files: ['src/features/**/*.{ts,tsx}'],
    forbidden: ['@widgets/*', '@app/*', '@/widgets/*', '@/app/*'],
  },
  {
    files: ['src/widgets/**/*.{ts,tsx}'],
    forbidden: ['@app/*', '@/app/*'],
  },
].map(({ files, forbidden }) => ({
  files,
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: forbidden.map((group) => ({
          group: [group],
          message: 'FSD: do not import upward across layers.',
        })),
      },
    ],
  },
}));

export default tseslint.config(
  { ignores: ['dist', 'dist-demo', 'coverage', 'node_modules', '*.html'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
      'jsx-a11y': jsxA11y,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.flatConfigs.recommended.rules,
      'jsx-a11y/no-autofocus': 'off',
      'react-refresh/only-export-components': 'off',
      'no-console': ['error', { allow: ['error'] }],
      'no-inline-comments': 'error',
      'no-warning-comments': ['error', { terms: ['todo', 'fixme', 'hack'], location: 'anywhere' }],
      complexity: ['error', 50],
      'max-depth': ['error', 5],
      'max-lines': ['error', { max: 600, skipBlankLines: true, skipComments: true }],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
    },
  },
  {
    files: ['src/**/*.tsx', 'src/**/lib/**/*.ts', 'src/**/model/**/*.ts', 'src/**/api/**/*.ts'],
    ignores: ['**/types.ts', '**/__tests__/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'TSInterfaceDeclaration',
          message: 'Declare types in model/types.ts or a sibling types.ts, not inline.',
        },
        {
          selector: 'TSTypeAliasDeclaration',
          message: 'Declare types in model/types.ts or a sibling types.ts, not inline.',
        },
      ],
    },
  },
  ...layerRestrictions,
  {
    files: ['**/__tests__/**/*.{ts,tsx}', 'jest.setup.ts'],
    languageOptions: { globals: { ...globals.jest, ...globals.browser } },
    rules: { 'max-lines': 'off' },
  },
  {
    files: ['scripts/**/*.{js,mjs,ts}'],
    rules: { 'no-console': ['error', { allow: ['info', 'warn', 'error'] }] },
  },
  {
    files: ['src/widgets/canvas/ui/block-view.tsx'],
    rules: {
      'jsx-a11y/no-noninteractive-tabindex': 'off',
      'jsx-a11y/no-noninteractive-element-interactions': 'off',
    },
  },
  prettier,
);
