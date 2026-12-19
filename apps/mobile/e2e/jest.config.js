/** Jest do Detox: separado do Jest de unidade (src/**), um teste por vez. */
module.exports = {
  rootDir: '..',
  testMatch: ['<rootDir>/e2e/**/*.e2e.ts'],
  testTimeout: 240_000,
  maxWorkers: 1,
  globalSetup: 'detox/runners/jest/globalSetup',
  globalTeardown: 'detox/runners/jest/globalTeardown',
  reporters: ['detox/runners/jest/reporter'],
  testEnvironment: 'detox/runners/jest/testEnvironment',
  transform: { '\\.ts$': ['babel-jest', { presets: ['babel-preset-expo'] }] },
  verbose: true,
};
