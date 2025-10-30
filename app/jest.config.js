const nextJest = require('next/jest')

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files
  dir: './',
})

// Add any custom config to be passed to Jest
const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js', '<rootDir>/jest.setup.modules.js'],
  moduleNameMapper: {
    // Handle module aliases (this will be automatically configured for you based on your tsconfig.json paths)
    '^@/(.*)$': '<rootDir>/src/$1',
    // Mock problematic ES modules
    '^uuid$': '<rootDir>/__mocks__/uuid.js',
    '^@solana/web3.js$': '<rootDir>/__mocks__/@solana/web3.js',
    '^@solana/web3.js/(.*)$': '<rootDir>/__mocks__/@solana/web3.js',
    '^@solana/wallet-adapter-react$': '<rootDir>/__mocks__/@solana/wallet-adapter-react.js',
    '^@solana/wallet-adapter-react/(.*)$': '<rootDir>/__mocks__/@solana/wallet-adapter-react.js',
    '^@solana/wallet-adapter-react-ui$': '<rootDir>/__mocks__/@solana/wallet-adapter-react-ui.js',
    '^@solana/wallet-adapter-react-ui/(.*)$': '<rootDir>/__mocks__/@solana/wallet-adapter-react-ui.js',
    '^@solana/spl-token$': '<rootDir>/__mocks__/@solana/spl-token.js',
    '^@coral-xyz/anchor$': '<rootDir>/__mocks__/@coral-xyz/anchor.js',
    '^@solana-mobile/wallet-adapter-mobile$': '<rootDir>/__mocks__/@solana-mobile/wallet-adapter-mobile.js',
    '^@solana/wallet-adapter-react-ui/styles.css$': 'identity-obj-proxy',
  },
  testEnvironment: 'jest-environment-jsdom',
  transformIgnorePatterns: [
    'node_modules/(?!(@solana|uuid|jayson|@coral-xyz)/)'
  ],
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.{js,jsx,ts,tsx}',
    '!src/**/index.{js,jsx,ts,tsx}', // Exclude barrel exports
    '!src/**/*.config.{js,jsx,ts,tsx}', // Exclude config files
  ],
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.{js,jsx,ts,tsx}',
    '<rootDir>/src/**/*.{test,spec}.{js,jsx,ts,tsx}'
  ],
  // Performance optimizations
  maxWorkers: '50%',
  testTimeout: 10000,
  // Coverage thresholds for quality gates
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },
  // Ignore patterns for faster test runs
  testPathIgnorePatterns: [
    '<rootDir>/.next/',
    '<rootDir>/node_modules/',
  ],
}

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
module.exports = createJestConfig(customJestConfig)