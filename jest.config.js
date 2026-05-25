/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/*.test.ts'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.test.ts',
    '!src/**/types.ts',
    '!src/backend/app.ts',
    '!src/backend/cli.ts',
  ],
  transform: {
    '^.+\\.tsx?$': ['ts-jest', { isolatedModules: true }],
  },
  coverageThreshold: {
    global: {
      branches: 45,
      functions: 55,
      lines: 50,
      statements: 50,
    },
    'src/backend/scenario-engine.ts': {
      branches: 70,
      functions: 80,
      lines: 80,
      statements: 80,
    },
    'src/backend/scoring-engine.ts': {
      branches: 80,
      functions: 95,
      lines: 95,
      statements: 90,
    },
    'src/backend/timer.ts': {
      branches: 80,
      functions: 95,
      lines: 95,
      statements: 95,
    },
    'src/backend/game-state.ts': {
      branches: 75,
      functions: 95,
      lines: 90,
      statements: 90,
    },
    'src/backend/deficiency-report.ts': {
      branches: 75,
      functions: 80,
      lines: 85,
      statements: 85,
    },
    'src/backend/export.ts': {
      branches: 70,
      functions: 95,
      lines: 95,
      statements: 95,
    },
    'src/backend/notification.ts': {
      branches: 60,
      functions: 90,
      lines: 80,
      statements: 80,
    },
    'src/shared/rule-data.ts': {
      branches: 95,
      functions: 95,
      lines: 95,
      statements: 95,
    },
  },
};