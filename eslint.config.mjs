import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';

export default defineConfig( [
  globalIgnores( ['.next/**', '.tmp-*/**', '.turbo/**', 'coverage/**', 'playwright-report/**', 'test-results/**', 'next-env.d.ts'] ),
  js.configs.recommended,
  ...nextVitals,
  {
    files: ['**/*.{js,jsx,mjs}'],
    plugins: { 'react-refresh': reactRefresh },
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    settings: {
      // Resolves the @/ alias from jsconfig.json.
      'import/resolver': { typescript: { project: './jsconfig.json' } }
    },
    rules: {
      // New in eslint-plugin-react-hooks 7. Existing components predate them;
      // turn them on together with the refactor that satisfies them.
      'react-hooks/refs': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-refresh/only-export-components': 'warn',
      'react/jsx-one-expression-per-line': ['error', { allow: 'single-child' }],
      'react/jsx-max-props-per-line': ['error', { maximum: 1, when: 'multiline' }],
      'react/jsx-first-prop-new-line': ['error', 'multiline-multiprop'],
      'react/jsx-closing-bracket-location': ['error', 'line-aligned'],
      'react/jsx-closing-tag-location': 'error',
      'react/jsx-indent': ['error', 2],
      'react/jsx-indent-props': ['error', 2],
      'react/jsx-wrap-multilines': [
        'error',
        {
          declaration: 'parens-new-line',
          assignment: 'parens-new-line',
          return: 'parens-new-line',
          arrow: 'parens-new-line',
          condition: 'parens-new-line',
          logical: 'parens-new-line',
          prop: 'ignore'
        }
      ],
      'react/jsx-curly-spacing': ['error', { when: 'always', children: true }],
      quotes: ['error', 'single', { avoidEscape: true }],
      'object-curly-spacing': ['error', 'always', { objectsInObjects: true }],
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'space-in-parens': 'off',
      'space-before-blocks': ['error', 'always'],
      'array-bracket-spacing': ['error', 'never'],
      'linebreak-style': 'off',
      'no-unexpected-multiline': 'warn',
      'keyword-spacing': ['error', { before: true, after: true }],
      'comma-dangle': ['error', 'never'],
      'comma-spacing': ['error', { before: false, after: true }],
      'arrow-spacing': ['error', { before: true, after: true }],
      indent: ['error', 2, { SwitchCase: 1 }],
      semi: ['error', 'always'],
      'no-trailing-spaces': 'error',
      'no-multi-spaces': 'error',
      'no-multiple-empty-lines': ['error', { max: 2, maxEOF: 1 }],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'prefer-const': 'error',
      'no-var': 'error',
      eqeqeq: ['error', 'always'],
      curly: ['error', 'all'],
      'no-empty': ['warn', { allowEmptyCatch: true }],
      'no-case-declarations': 'warn',
      'import/no-unresolved': ['error', { ignore: ['^next/font/'] }]
    }
  },
  {
    files: [
      'src/features/*/components/**',
      'src/features/*/hooks/**',
      'src/features/*/api/**',
      'src/shared/**'
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/server', '**/server/*'],
              message: 'Server-only modules (db, email, auth secrets) must not be imported from client code. Call an API route instead.'
            }
          ]
        }
      ]
    }
  }
] );
