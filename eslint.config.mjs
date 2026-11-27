import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['**/node_modules/**', '**/dist/**', '**/.next/**', '**/src/generated/**'] },
  { files: ['apps/api/src/**/*.ts', 'apps/api/prisma.config.ts'], extends: [...tseslint.configs.recommended] },
);
