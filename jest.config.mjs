export default {
  testEnvironment: 'node',
  verbose: true,
  roots: ['<rootDir>/tests'],
  moduleFileExtensions: ['js', 'json'],
  // No extensionsToTreatAsEsm needed because "type": "module" is set
  transform: {},
};
