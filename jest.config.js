module.exports = {
  testEnvironment: 'jsdom',
  // Load the CommonJS builds of packages that also ship ES modules for browsers
  testEnvironmentOptions: {
    customExportConditions: ['node', 'require', 'default']
  },
  collectCoverageFrom: [
    '**/*.{js,jsx,ts,tsx}',
    '!**/node_modules/**',
    '!**/tests/**',
    '!**/coverage/**',
    '!jest.config.js'
  ],
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100
    }
  },
  moduleNameMapper: {
    '^swiper/css$': '<rootDir>/__mocks__/styleMock.js',
    '\\.(css|scss)$': '<rootDir>/__mocks__/styleMock.js',
    '\\.(jpg|jpeg|png|gif|eot|otf|webp|svg|ttf|woff|woff2|mp4|webm|wav|mp3|m4a|aac|oga)$':
      '<rootDir>/__mocks__/fileMock.js'
  },
  setupFiles: ['<rootDir>/__tests__/setupTests.js'],
  testMatch: ['**/?(*.)+(spec).[jt]s?(x)'],
  testPathIgnorePatterns: [
    '/.next/',
    '/node_modules/',
    '/tests/',
    '/coverage/',
    '/.claude/' // worktrees other sessions keep inside the checkout
  ],
  transform: {
    '^.+\\.jsx?$': 'babel-jest',
    '^.+\\.mjs$': ['babel-jest', { presets: ['next/babel'] }],
    '^.+\\.(ts|tsx)$': 'babel-jest'
  },
  transformIgnorePatterns: ['/node_modules/(?!swiper/)'], // published as ES modules only
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts']
};
