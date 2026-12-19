'use strict';
// Serialize the same 60-square map used by the JavaScript proof checker.
const { CAMPS, HQ, roads, rails } = require('../engine.js');
const { writeFileSync } = require('node:fs');
const { join } = require('node:path');

function mask(squares) {
  let result = 0n;
  for (const square of squares) result |= 1n << BigInt(square);
  return String(result);
}

const words = [CAMPS, HQ, ...roads, ...rails].map(mask);
if (words.length !== 122) throw new Error('Unexpected board geometry');
writeFileSync(join(__dirname, 'board.dat'), words.join(' ') + '\n');
