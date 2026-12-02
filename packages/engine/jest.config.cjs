module.exports = {
  testEnvironment: 'node',

  roots: ['<rootDir>'],

  testMatch: ['**/tests/**/*.spec.ts'],

  transform: {
    '^.+\\.tsx?$': [
      '@swc/jest',
      {
        jsc: {
          parser: {
            syntax: 'typescript'
          },
          target: 'es2022'
        },
        module: {
          type: 'commonjs'
        }
      }
    ]
  }
};