/* Babel is used by Jest (via babel-jest) to transform the project's TypeScript
 * and ES module syntax into something the test runner can execute. This file is
 * .cjs so it stays CommonJS even though package.json sets "type": "module".
 */
module.exports = {
    presets: [
        ['@babel/preset-env', { targets: { node: 'current' } }],
        '@babel/preset-typescript',
    ],
};
