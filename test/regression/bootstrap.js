// Run with Node.js against the SDK source, without making network requests.
require('babel-register')({
  babelrc: false,
  presets: [['env', {targets: {node: 'current'}}], 'stage-2', 'flow'],
  ignore: /node_modules/,
});
const path = require('path');
exports.assert = require('assert');
exports.load = name => require(path.join(process.env.SDK_REGRESSION_SOURCE || path.join(__dirname, '../../src'), name));
exports.run = test => test().then(() => console.log('PASS'), error => {
  console.error(error);
  process.exitCode = 1;
});
