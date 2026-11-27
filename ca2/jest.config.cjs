/* Jest configuration. The unit tests target the pure functions in
 * game-logic.ts, so a plain Node environment is enough (no DOM needed).
 */
module.exports = {
    testEnvironment: 'node',
    moduleFileExtensions: ['ts', 'js'],
    testMatch: ['**/__tests__/**/*.test.ts'],
};
