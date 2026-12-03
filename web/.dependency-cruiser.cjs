/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'warn',
      comment: 'Circular dependencies hinder maintainability and tree-shaking.',
      from: {},
      to: {
        circular: true,
      },
    },
    {
      name: 'no-deprecated-core',
      comment: 'Do not depend on deprecated Node.js core modules.',
      severity: 'error',
      from: {},
      to: {
        dependencyTypes: ['core'],
        path: '^(punycode|domain|constants|sys|_linklist|_stream_wrap)$',
      },
    },
    {
      name: 'no-components-importing-app-api',
      comment: 'UI components must not directly import Next.js API route handlers.',
      severity: 'error',
      from: {
        path: '^src/components/',
      },
      to: {
        path: '^src/app/api/',
      },
    },
    {
      name: 'no-lib-importing-app-routes',
      comment: 'Shared library modules in src/lib must not depend on Next.js app routes.',
      severity: 'error',
      from: {
        path: '^src/lib/',
      },
      to: {
        path: '^src/app/',
      },
    },
  ],
  options: {
    doNotFollow: {
      path: ['node_modules', '\\.next', 'playwright-report', 'test-results'],
    },
    tsPreCompilationDeps: true,
    tsConfig: {
      fileName: 'tsconfig.json',
    },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
    },
  },
};
